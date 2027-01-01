import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getRazorpayClient, isRazorpayConfigured } from "@/lib/razorpay";
import { getBrandConfig } from "@/lib/settings";

const createOrderSchema = z.object({
  bookingId: z.string().min(1),
  type: z.enum(["ADVANCE", "FULL"]).default("ADVANCE"),
});

export async function POST(req: Request) {
  if (!isRazorpayConfigured()) {
    return NextResponse.json({ error: "Online payments are not configured yet." }, { status: 503 });
  }

  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Sign in required to pay online." }, { status: 401 });

  try {
    const parsed = createOrderSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid payment request" }, { status: 400 });

    const booking = await prisma.booking.findUnique({ where: { id: parsed.data.bookingId } });
    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

    const isOwner = session.role === "OWNER" || session.role === "STAFF";
    if (!isOwner && booking.userId !== session.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!booking.totalAmount || Number(booking.totalAmount) <= 0) {
      return NextResponse.json({ error: "Booking quotation amount is not finalized yet." }, { status: 400 });
    }

    const total = Number(booking.totalAmount);
    const paid = Number(booking.paidAmount);
    const balance = Math.max(0, total - paid);
    if (balance <= 0) {
      return NextResponse.json({ error: "Booking is already fully paid." }, { status: 400 });
    }

    const brand = await getBrandConfig();
    const amountINR =
      parsed.data.type === "FULL"
        ? balance
        : Math.min(balance, Math.max(1, Math.round((total * brand.advancePercent) / 100)));

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: Math.round(amountINR * 100),
      currency: "INR",
      receipt: `${booking.referenceId}-${Date.now().toString().slice(-6)}`,
      notes: { bookingId: booking.id, referenceId: booking.referenceId, type: parsed.data.type },
    });

    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        razorpayOrderId: order.id,
        amount: amountINR,
        currency: "INR",
        type: parsed.data.type,
        status: "CREATED",
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      bookingRef: booking.referenceId,
      customerName: booking.customerName,
      customerEmail: booking.customerEmail || "",
      customerPhone: booking.customerPhone,
    });
  } catch {
    return NextResponse.json({ error: "Unable to initiate Razorpay order." }, { status: 500 });
  }
}
