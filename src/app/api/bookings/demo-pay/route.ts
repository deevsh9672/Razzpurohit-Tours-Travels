import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getBrandConfig } from "@/lib/settings";
import { isRazorpayConfigured } from "@/lib/razorpay";
import { buildWhatsAppUrl, generateReferenceId } from "@/lib/utils";
import { logActivity, logServerError } from "@/lib/audit";

const demoPaySchema = z.object({
  serviceType: z.enum(["CAB", "FLIGHT", "TRAIN", "BUS", "HOTEL", "TOUR", "CUSTOM_TRIP"]),
  cabTripType: z.enum(["AIRPORT", "LOCAL", "ONE_WAY", "ROUND_TRIP", "ALL_INDIA"]).optional(),
  vehicleCategoryId: z.string().optional(),
  packageId: z.string().optional(),
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z
    .string()
    .transform((v) => v.replace(/\D/g, "").slice(-10))
    .refine((v) => /^[6-9]\d{9}$/.test(v), "Enter a valid 10-digit Indian mobile number"),
  customerEmail: z.string().trim().email().optional().or(z.literal("")),
  pickupLocation: z.string().trim().max(255).optional(),
  dropLocation: z.string().trim().max(255).optional(),
  pickupDate: z.string().optional(),
  pickupTime: z.string().optional(),
  returnDate: z.string().optional(),
  passengers: z.coerce.number().int().min(1).max(100).default(1),
  specialRequests: z.string().max(1500).optional(),
  subtotalAmount: z.coerce.number().positive().max(2_000_000),
  gstRate: z.coerce.number().min(0).max(28).default(5),
  couponCode: z.string().trim().max(40).optional(),
  payPlan: z.enum(["FULL", "ADVANCE", "PAY_LATER"]).default("ADVANCE"),
  paymentMethod: z.enum(["UPI", "CARD", "NETBANKING", "PAY_LATER"]).default("UPI"),
  paymentDetail: z.string().max(120).optional(),
  metadata: z.record(z.unknown()).optional(),
});

// Built-in demo coupons (used if DB is unreachable on stateless Vercel preview)
const FALLBACK_COUPONS: Record<string, { type: "PERCENT" | "FLAT"; value: number; min: number; max?: number }> = {
  WELCOME10: { type: "PERCENT", value: 10, min: 1500, max: 1000 },
  JAIPUR500: { type: "FLAT", value: 500, min: 3000 },
};

export async function POST(req: Request) {
  // Disable simulated demo checkout only when LIVE Razorpay keys (rzp_live_...) are active
  // (or when explicitly disabled via DEMO_CHECKOUT_DISABLED=true)
  const demoExplicitlyDisabled = process.env.DEMO_CHECKOUT_DISABLED === "true";
  const razorpayLive = Boolean(
    process.env.RAZORPAY_KEY_ID?.startsWith("rzp_live_") &&
      process.env.RAZORPAY_KEY_SECRET
  );
  if (demoExplicitlyDisabled || razorpayLive) {
    return NextResponse.json(
      { error: "Demo checkout is disabled because live Razorpay payments are active." },
      { status: 403 }
    );
  }

  try {
    const raw = await req.json();
    const parsed = demoPaySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const brand = await getBrandConfig().catch(() => ({
      brandName: "Razzpurohit Tours & Travels",
      phone: "9079053287",
      whatsapp: "919079053287",
      email: "bookings@razzpurohittours.com",
    }));

    let session = null;
    try {
      session = await getSessionUser();
    } catch {
      session = null;
    }

    // Calculate coupon discount (DB first, fallback to built-in demo coupons)
    let couponId: string | null = null;
    let discountAmount = 0;

    if (d.couponCode) {
      const upper = d.couponCode.toUpperCase().trim();
      let dbMatched = false;
      try {
        const coupon = await prisma.coupon.findUnique({ where: { code: upper } });
        const now = new Date();
        if (
          coupon &&
          coupon.isActive &&
          (!coupon.validFrom || coupon.validFrom <= now) &&
          (!coupon.validUntil || coupon.validUntil >= now) &&
          (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit) &&
          (!coupon.minBookingAmount || d.subtotalAmount >= Number(coupon.minBookingAmount))
        ) {
          couponId = coupon.id;
          const rawDisc =
            coupon.discountType === "PERCENT"
              ? (d.subtotalAmount * Number(coupon.discountValue)) / 100
              : Number(coupon.discountValue);
          discountAmount = coupon.maxDiscount ? Math.min(rawDisc, Number(coupon.maxDiscount)) : rawDisc;
          discountAmount = Math.round(Math.min(discountAmount, d.subtotalAmount) * 100) / 100;
          dbMatched = true;
        }
      } catch {
        dbMatched = false;
      }

      if (!dbMatched && FALLBACK_COUPONS[upper]) {
        const rule = FALLBACK_COUPONS[upper];
        if (d.subtotalAmount >= rule.min) {
          const rawDisc = rule.type === "PERCENT" ? (d.subtotalAmount * rule.value) / 100 : rule.value;
          discountAmount = rule.max ? Math.min(rawDisc, rule.max) : rawDisc;
          discountAmount = Math.round(Math.min(discountAmount, d.subtotalAmount) * 100) / 100;
        }
      }
    }

    const afterDiscount = Math.max(0, d.subtotalAmount - discountAmount);
    const gstAmount = Math.round(((afterDiscount * d.gstRate) / 100) * 100) / 100;
    const totalAmount = Math.round((afterDiscount + gstAmount) * 100) / 100;
    const advanceAmount = Math.round(totalAmount * 0.25);
    const paidNow =
      d.payPlan === "PAY_LATER" || d.paymentMethod === "PAY_LATER"
        ? 0
        : d.payPlan === "FULL"
        ? totalAmount
        : advanceAmount;
    const paymentStatus = paidNow === 0 ? "UNPAID" : paidNow >= totalAmount ? "PAID" : "PARTIAL";
    const bookingStatus = paidNow > 0 ? "CONFIRMED" : "NEW";

    const referenceId = generateReferenceId("RPT");
    const demoPaymentId =
      paidNow > 0 ? `DEMO_PAY_${crypto.randomBytes(4).toString("hex").toUpperCase()}` : null;

    // Persist to DB when available (local demo.db or connected Hostinger MySQL)
    let persisted = false;
    let bookingId = `demo-${crypto.randomBytes(4).toString("hex")}`;

    try {
      const booking = await prisma.booking.create({
        data: {
          referenceId,
          serviceType: d.serviceType,
          cabTripType: d.cabTripType ?? null,
          status: bookingStatus,
          paymentStatus,
          userId: session?.id ?? null,
          vehicleCategoryId: d.vehicleCategoryId || null,
          packageId: d.packageId || null,
          couponId,
          customerName: d.customerName,
          customerPhone: d.customerPhone,
          customerEmail: d.customerEmail || null,
          pickupLocation: d.pickupLocation || null,
          dropLocation: d.dropLocation || null,
          pickupDate: d.pickupDate ? new Date(d.pickupDate) : null,
          pickupTime: d.pickupTime || null,
          returnDate: d.returnDate ? new Date(d.returnDate) : null,
          passengers: d.passengers,
          subtotalAmount: d.subtotalAmount,
          discountAmount: discountAmount > 0 ? discountAmount : null,
          gstRate: d.gstRate,
          gstAmount,
          totalAmount,
          advanceAmount,
          paidAmount: paidNow,
          specialRequests: d.specialRequests || null,
          metadataJson: JSON.stringify({
            ...(d.metadata || {}),
            demoCheckout: true,
            paymentMethod: d.paymentMethod,
            paymentDetail: d.paymentDetail || null,
          }),
        },
      });
      bookingId = booking.id;
      persisted = true;

      if (couponId) {
        await prisma.coupon
          .update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } })
          .catch(() => undefined);
      }

      if (paidNow > 0 && demoPaymentId) {
        await prisma.payment.create({
          data: {
            bookingId: booking.id,
            razorpayPaymentId: demoPaymentId,
            amount: paidNow,
            currency: "INR",
            type: paidNow >= totalAmount ? "FULL" : "ADVANCE",
            status: "VERIFIED",
            method: `${d.paymentMethod} (Demo)${d.paymentDetail ? ` • ${d.paymentDetail}` : ""}`,
            notes: "Simulated demo online payment — no real money charged.",
          },
        });
      }

      await prisma.bookingNote.create({
        data: {
          bookingId: booking.id,
          authorId: session?.id ?? null,
          content:
            paidNow > 0
              ? `Demo ${d.paymentMethod} payment of ₹${paidNow} confirmed (${demoPaymentId}).`
              : "Booking created with Pay Later option via checkout.",
          isSystem: true,
        },
      });

      await logActivity({
        userId: session?.id ?? null,
        role: session?.role ?? "GUEST",
        action: paidNow > 0 ? "DEMO_CHECKOUT_PAID" : "BOOKING_CREATED",
        entityType: "Booking",
        entityId: booking.id,
        details: { referenceId, serviceType: d.serviceType, totalAmount, paidNow, method: d.paymentMethod },
      });
    } catch (dbErr) {
      // On stateless preview hosts (e.g. Vercel without MySQL attached), still return a clean demo receipt
      logServerError("demo-pay.db-fallback", dbErr);
      persisted = false;
    }

    const waText = [
      `Namaste Razzpurohit Tours & Travels,`,
      `My ${d.serviceType} booking is ${bookingStatus} (Demo).`,
      `Ref ID: ${referenceId}`,
      `Guest: ${d.customerName} (${d.customerPhone})`,
      d.pickupLocation ? `Details: ${d.pickupLocation}${d.dropLocation ? ` → ${d.dropLocation}` : ""}` : "",
      `Total: INR ${totalAmount} | Paid: INR ${paidNow} (${paymentStatus})`,
    ]
      .filter(Boolean)
      .join("\n");

    return NextResponse.json(
      {
        ok: true,
        persisted,
        demoMode: true,
        booking: {
          id: bookingId,
          referenceId,
          serviceType: d.serviceType,
          status: bookingStatus,
          paymentStatus,
          subtotalAmount: d.subtotalAmount,
          discountAmount,
          gstRate: d.gstRate,
          gstAmount,
          totalAmount,
          paidAmount: paidNow,
          balanceAmount: Math.max(0, Math.round((totalAmount - paidNow) * 100) / 100),
        },
        paymentRef: demoPaymentId,
        paymentMethod: d.paymentMethod,
        whatsappUrl: buildWhatsAppUrl(brand.whatsapp, waText),
        pdfInvoiceUrl: persisted
          ? `/api/bookings/pdf?referenceId=${encodeURIComponent(referenceId)}&phone=${encodeURIComponent(d.customerPhone)}&type=INVOICE`
          : "",
        pdfReceiptUrl: persisted
          ? `/api/bookings/pdf?referenceId=${encodeURIComponent(referenceId)}&phone=${encodeURIComponent(d.customerPhone)}&type=RECEIPT`
          : "",
      },
      { status: 201 }
    );
  } catch (err) {
    logServerError("POST /api/bookings/demo-pay", err);
    return NextResponse.json({ error: "Checkout failed. Please try again." }, { status: 500 });
  }
}
