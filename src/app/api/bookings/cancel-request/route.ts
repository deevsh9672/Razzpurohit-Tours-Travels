import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cancelRequestSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logActivity } from "@/lib/audit";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`cancel:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = cancelRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid cancellation request" },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { referenceId: parsed.data.referenceId.toUpperCase() },
    });
    if (!booking || booking.customerPhone !== parsed.data.phone) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    if (booking.status === "CANCELLED" || booking.status === "COMPLETED") {
      return NextResponse.json({ error: "This booking can no longer be cancelled online." }, { status: 400 });
    }

    await prisma.booking.update({
      where: { id: booking.id },
      data: {
        cancellationRequested: true,
        cancellationReason: parsed.data.reason,
      },
    });

    await prisma.bookingNote.create({
      data: {
        bookingId: booking.id,
        content: `Customer requested cancellation: ${parsed.data.reason}`,
        isSystem: true,
      },
    });

    await logActivity({
      role: "CUSTOMER",
      action: "CANCELLATION_REQUESTED",
      entityType: "Booking",
      entityId: booking.id,
      details: { referenceId: booking.referenceId },
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to submit cancellation request." }, { status: 500 });
  }
}
