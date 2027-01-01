import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getRazorpayClient, isRazorpayConfigured } from "@/lib/razorpay";
import { getBrandConfig } from "@/lib/settings";
import { generateReferenceId } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const guestOrderSchema = z.object({
  serviceType: z.enum(["CAB", "FLIGHT", "TRAIN", "BUS", "HOTEL", "TOUR"]),
  cabTripType: z.enum(["AIRPORT", "LOCAL", "ONE_WAY", "ROUND_TRIP", "ALL_INDIA"]).optional(),
  vehicleCategoryId: z.string().optional(),
  packageId: z.string().optional(),
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(8).max(20),
  customerEmail: z.string().trim().email().optional().or(z.literal("")),
  pickupLocation: z.string().trim().min(1).max(240),
  dropLocation: z.string().trim().max(240).optional(),
  pickupDate: z.string().trim().min(4).max(30),
  pickupTime: z.string().trim().max(20).optional(),
  passengers: z.number().int().min(1).max(60).default(1),
  subtotalAmount: z.number().positive().max(2000000),
  gstRate: z.number().min(0).max(28).default(5),
  couponCode: z.string().trim().max(40).optional(),
  payPlan: z.enum(["FULL", "ADVANCE"]).default("ADVANCE"),
  metadata: z.record(z.unknown()).optional(),
  title: z.string().trim().max(180).optional(),
});

export async function POST(req: Request) {
  if (!isRazorpayConfigured()) {
    return NextResponse.json({ error: "Razorpay credentials are not configured." }, { status: 503 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`rzp-guest-order:${ip}`, 25, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many payment attempts. Please wait." }, { status: 429 });
  }

  try {
    const parsed = guestOrderSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your booking details.", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const phone = d.customerPhone.replace(/\D/g, "").slice(-10);
    const brand = await getBrandConfig().catch(() => ({ advancePercent: 25 }));
    const referenceId = generateReferenceId("RPT");

    // Coupon validation (supports DB coupons + standard demo coupons)
    let discountAmount = 0;
    let appliedCouponId: string | null = null;
    let appliedCoupon: string | null = null;
    const code = d.couponCode?.toUpperCase().trim();
    if (code) {
      let matched = false;
      try {
        const coupon = await prisma.coupon.findUnique({ where: { code } });
        if (coupon && coupon.isActive && d.subtotalAmount >= Number(coupon.minBookingAmount ?? 0)) {
          matched = true;
          appliedCouponId = coupon.id;
          appliedCoupon = coupon.code;
          discountAmount =
            coupon.discountType === "PERCENT"
              ? Math.min((d.subtotalAmount * Number(coupon.discountValue)) / 100, Number(coupon.maxDiscount ?? d.subtotalAmount))
              : Number(coupon.discountValue);
        }
      } catch {
        // Fallback when DB is unreachable (e.g., stateless preview)
      }
      if (!matched) {
        if (code === "WELCOME10" && d.subtotalAmount >= 500) {
          appliedCoupon = "WELCOME10";
          discountAmount = Math.min(Math.round(d.subtotalAmount * 0.1), 1500);
        } else if (code === "JAIPUR500" && d.subtotalAmount >= 2500) {
          appliedCoupon = "JAIPUR500";
          discountAmount = 500;
        }
      }
      discountAmount = Math.min(d.subtotalAmount, Math.round(discountAmount));
    }

    const taxable = Math.max(0, d.subtotalAmount - discountAmount);
    const gstAmount = Math.round(((taxable * d.gstRate) / 100) * 100) / 100;
    const totalAmount = Math.round((taxable + gstAmount) * 100) / 100;
    const advancePct = brand.advancePercent || 25;
    const amountToPay =
      d.payPlan === "FULL"
        ? totalAmount
        : Math.max(1, Math.min(totalAmount, Math.round((totalAmount * advancePct) / 100)));

    // Create real Razorpay Order via official Node SDK
    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: Math.round(amountToPay * 100), // paise
      currency: "INR",
      receipt: `${referenceId}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
      notes: {
        referenceId,
        serviceType: d.serviceType,
        payPlan: d.payPlan,
        title: (d.title || d.serviceType).slice(0, 100),
      },
    });

    // Save booking + Payment order in DB if available
    let persisted = false;
    let bookingId: string | null = null;
    try {
      const session = await getSessionUser();
      const created = await prisma.booking.create({
        data: {
          referenceId,
          userId: session?.id ?? null,
          serviceType: d.serviceType,
          cabTripType: d.cabTripType ?? null,
          vehicleCategoryId: d.vehicleCategoryId || null,
          packageId: d.packageId || null,
          status: "NEW",
          customerName: d.customerName,
          customerPhone: phone,
          customerEmail: d.customerEmail || null,
          pickupLocation: d.pickupLocation,
          dropLocation: d.dropLocation || null,
          pickupDate: new Date(`${d.pickupDate}T00:00:00.000Z`),
          pickupTime: d.pickupTime || null,
          passengers: d.passengers,
          subtotalAmount: taxable,
          gstRate: d.gstRate,
          gstAmount,
          discountAmount,
          totalAmount,
          paidAmount: 0,
          paymentStatus: "UNPAID",
          couponId: appliedCouponId,
          metadataJson: JSON.stringify({
            ...(d.metadata ?? {}),
            title: d.title,
            couponCode: appliedCoupon,
            razorpayOrderId: order.id,
          }),
        },
      });
      bookingId = created.id;
      await prisma.payment.create({
        data: {
          bookingId: created.id,
          razorpayOrderId: order.id,
          amount: amountToPay,
          currency: "INR",
          type: d.payPlan,
          status: "CREATED",
        },
      });
      persisted = true;
    } catch (dbErr) {
      console.warn("[razorpay-guest-order] DB unavailable; continuing with verified Razorpay order:", dbErr instanceof Error ? dbErr.message : dbErr);
    }

    return NextResponse.json({
      ok: true,
      orderId: order.id,
      amount: order.amount,
      amountINR: amountToPay,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
      referenceId,
      bookingId,
      persisted,
      totals: {
        subtotalAmount: d.subtotalAmount,
        discountAmount,
        gstRate: d.gstRate,
        gstAmount,
        totalAmount,
        amountToPay,
        balanceAmount: Math.max(0, Math.round((totalAmount - amountToPay) * 100) / 100),
      },
    });
  } catch (err) {
    console.error("[razorpay-guest-order] Error:", err);
    return NextResponse.json(
      { error: "Unable to create Razorpay order. Please check your Razorpay keys or try again." },
      { status: 500 }
    );
  }
}
