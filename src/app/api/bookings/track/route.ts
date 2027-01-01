import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { trackBookingSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`track:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many lookup attempts. Please wait." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = trackBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Enter valid reference ID and phone." },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { referenceId: parsed.data.referenceId.toUpperCase() },
      include: {
        driver: { include: { user: { select: { name: true, phone: true } } } },
        vehicle: { select: { registrationNo: true, model: true } },
      },
    });

    if (!booking || booking.customerPhone !== parsed.data.phone) {
      return NextResponse.json(
        { error: "No booking matched that Reference ID and mobile number." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      booking: {
        referenceId: booking.referenceId,
        serviceType: booking.serviceType,
        cabTripType: booking.cabTripType,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        customerName: booking.customerName,
        pickupLocation: booking.pickupLocation,
        dropLocation: booking.dropLocation,
        pickupDate: booking.pickupDate?.toISOString() ?? null,
        returnDate: booking.returnDate?.toISOString() ?? null,
        passengers: booking.passengers,
        totalAmount: booking.totalAmount ? Number(booking.totalAmount) : null,
        paidAmount: Number(booking.paidAmount),
        cancellationRequested: booking.cancellationRequested,
        driver: booking.driver
          ? { name: booking.driver.user.name, phone: booking.driver.user.phone }
          : null,
        vehicle: booking.vehicle,
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to look up booking right now." }, { status: 500 });
  }
}
