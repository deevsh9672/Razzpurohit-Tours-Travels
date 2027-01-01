import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createBookingSchema } from "@/lib/validators";
import { calculateCabFare } from "@/lib/fare";
import { getBrandConfig } from "@/lib/settings";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { buildWhatsAppUrl, generateReferenceId } from "@/lib/utils";
import { dispatchBookingAlert } from "@/lib/notifications";
import { logActivity, logServerError } from "@/lib/audit";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`booking:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many booking submissions. Please call 9079053287 for instant help." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.website) {
      // Spam honeypot triggered
      return NextResponse.json({ error: "Submission rejected" }, { status: 400 });
    }

    const [session, brand] = await Promise.all([getSessionUser(), getBrandConfig()]);
    const referenceId = generateReferenceId("RPT");

    // Calculate fare ONLY from admin-configured rates (never invented)
    let fareEstimate = null;
    let subtotalAmount: number | null = null;
    let discountAmount = 0;
    let gstAmount: number | null = null;
    let totalAmount: number | null = null;
    let advanceAmount: number | null = null;
    let couponId: string | null = null;

    if (data.serviceType === "CAB" && data.vehicleCategoryId && data.cabTripType) {
      const cat = await prisma.vehicleCategory.findUnique({ where: { id: data.vehicleCategoryId } });
      if (cat) {
        const days =
          data.pickupDate && data.returnDate
            ? Math.max(
                1,
                Math.ceil(
                  (new Date(data.returnDate).getTime() - new Date(data.pickupDate).getTime()) /
                    86_400_000
                ) + 1
              )
            : 1;
        fareEstimate = calculateCabFare({
          tripType: data.cabTripType,
          distanceKm: data.estimatedKm,
          days,
          pickupTime: data.pickupTime,
          rateCard: {
            ratePerKm: cat.ratePerKm ? Number(cat.ratePerKm) : null,
            minKmPerDay: cat.minKmPerDay,
            driverAllowancePerDay: cat.driverAllowancePerDay ? Number(cat.driverAllowancePerDay) : null,
            nightCharge: cat.nightCharge ? Number(cat.nightCharge) : null,
            nightStartHour: cat.nightStartHour,
            nightEndHour: cat.nightEndHour,
            airportBaseFare: cat.airportBaseFare ? Number(cat.airportBaseFare) : null,
            localPackage8h80km: cat.localPackage8h80km ? Number(cat.localPackage8h80km) : null,
          },
          gstEnabled: brand.gstEnabled,
          gstRate: brand.gstRate,
        });

        if (fareEstimate.mode === "ESTIMATED") {
          subtotalAmount = fareEstimate.subtotal;
          gstAmount = fareEstimate.gstAmount;
          totalAmount = fareEstimate.totalEstimated;
        }
      }
    }

    // Validate coupon if provided
    if (data.couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: data.couponCode.toUpperCase() },
      });
      const now = new Date();
      if (
        coupon &&
        coupon.isActive &&
        (!coupon.validFrom || coupon.validFrom <= now) &&
        (!coupon.validUntil || coupon.validUntil >= now) &&
        (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit)
      ) {
        couponId = coupon.id;
        if (subtotalAmount && subtotalAmount > 0) {
          if (!coupon.minBookingAmount || subtotalAmount >= Number(coupon.minBookingAmount)) {
            const rawDisc =
              coupon.discountType === "PERCENT"
                ? (subtotalAmount * Number(coupon.discountValue)) / 100
                : Number(coupon.discountValue);
            discountAmount = coupon.maxDiscount
              ? Math.min(rawDisc, Number(coupon.maxDiscount))
              : rawDisc;
            discountAmount = Math.min(discountAmount, subtotalAmount);
            const afterDisc = subtotalAmount - discountAmount;
            gstAmount = brand.gstEnabled ? Math.round(((afterDisc * brand.gstRate) / 100) * 100) / 100 : 0;
            totalAmount = Math.round((afterDisc + gstAmount) * 100) / 100;
          }
        }
      }
    }

    if (totalAmount && totalAmount > 0) {
      advanceAmount = Math.round((totalAmount * brand.advancePercent) / 100);
    }

    const booking = await prisma.booking.create({
      data: {
        referenceId,
        serviceType: data.serviceType,
        cabTripType: data.cabTripType ?? null,
        status: "NEW",
        paymentStatus: totalAmount && totalAmount > 0 ? "UNPAID" : "QUOTE_PENDING",
        userId: session?.id ?? null,
        vehicleCategoryId: data.vehicleCategoryId || null,
        packageId: data.packageId || null,
        couponId,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail || null,
        pickupLocation: data.pickupLocation || null,
        dropLocation: data.dropLocation || null,
        pickupDate: data.pickupDate ? new Date(data.pickupDate) : null,
        pickupTime: data.pickupTime || null,
        returnDate: data.returnDate ? new Date(data.returnDate) : null,
        passengers: data.passengers,
        luggage: data.luggage ?? null,
        estimatedKm: data.estimatedKm ?? null,
        fareEstimateJson: fareEstimate ? JSON.stringify(fareEstimate) : null,
        subtotalAmount,
        discountAmount: discountAmount > 0 ? discountAmount : null,
        gstRate: brand.gstEnabled ? brand.gstRate : null,
        gstAmount,
        totalAmount,
        advanceAmount,
        specialRequests: data.specialRequests || null,
        metadataJson: data.metadata ? JSON.stringify(data.metadata) : null,
      },
    });

    if (couponId) {
      await prisma.coupon.update({
        where: { id: couponId },
        data: { usedCount: { increment: 1 } },
      }).catch(() => undefined);
    }

    await prisma.bookingNote.create({
      data: {
        bookingId: booking.id,
        authorId: session?.id ?? null,
        content: `Booking enquiry created via website (${booking.serviceType}).`,
        isSystem: true,
      },
    });

    await logActivity({
      userId: session?.id ?? null,
      role: session?.role ?? "GUEST",
      action: "BOOKING_CREATED",
      entityType: "Booking",
      entityId: booking.id,
      details: { referenceId, serviceType: booking.serviceType },
      ipAddress: ip,
    });

    const summary = `Route: ${booking.pickupLocation || "—"} to ${booking.dropLocation || "—"} | Date: ${
      data.pickupDate || "Flexible"
    } | Passengers: ${booking.passengers}`;

    // Non-blocking notification dispatch (Email / WhatsApp Cloud API if configured)
    dispatchBookingAlert({
      event: "ENQUIRY_CREATED",
      referenceId: booking.referenceId,
      customerName: booking.customerName,
      customerPhone: booking.customerPhone,
      customerEmail: booking.customerEmail,
      serviceType: booking.serviceType,
      summary,
    }).catch(() => undefined);

    const waText = [
      `Namaste Razzpurohit Tours & Travels,`,
      `I have submitted a ${booking.serviceType} enquiry.`,
      `Ref ID: ${booking.referenceId}`,
      `Name: ${booking.customerName}`,
      `Phone: ${booking.customerPhone}`,
      booking.pickupLocation ? `From: ${booking.pickupLocation}` : "",
      booking.dropLocation ? `To: ${booking.dropLocation}` : "",
      data.pickupDate ? `Date: ${data.pickupDate}` : "",
      `Passengers: ${booking.passengers}`,
      totalAmount ? `Estimated Total: INR ${totalAmount} (Tolls/parking extra)` : `Please share a transparent quote.`,
    ]
      .filter(Boolean)
      .join("\n");

    return NextResponse.json(
      {
        booking: {
          id: booking.id,
          referenceId: booking.referenceId,
          serviceType: booking.serviceType,
          status: booking.status,
          subtotalAmount: booking.subtotalAmount ? Number(booking.subtotalAmount) : null,
          discountAmount: booking.discountAmount ? Number(booking.discountAmount) : 0,
          gstAmount: booking.gstAmount ? Number(booking.gstAmount) : null,
          totalAmount: booking.totalAmount ? Number(booking.totalAmount) : null,
        },
        fareEstimate,
        whatsappUrl: buildWhatsAppUrl(brand.whatsapp, waText),
        message: "Saved to our booking desk. Share on WhatsApp for instant confirmation.",
      },
      { status: 201 }
    );
  } catch (err) {
    logServerError("POST /api/bookings", err);
    return NextResponse.json(
      { error: "Unable to save booking right now. Please ensure the database is connected or call 9079053287." },
      { status: 500 }
    );
  }
}
