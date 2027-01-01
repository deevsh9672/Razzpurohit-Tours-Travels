import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, AuthError } from "@/lib/auth";
import { getRazorpayClient, isRazorpayConfigured } from "@/lib/razorpay";
import { logActivity } from "@/lib/audit";

const refundSchema = z.object({
  paymentId: z.string().min(1),
  amountINR: z.coerce.number().positive().optional(),
  reason: z.string().max(250).optional(),
});

export async function POST(req: Request) {
  try {
    const admin = await requireRole(["OWNER"]);
    if (!isRazorpayConfigured()) {
      return NextResponse.json({ error: "Razorpay not configured." }, { status: 503 });
    }
    const parsed = refundSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid refund request" }, { status: 400 });

    const payment = await prisma.payment.findUnique({ where: { id: parsed.data.paymentId } });
    if (!payment || !payment.razorpayPaymentId || payment.status !== "VERIFIED") {
      return NextResponse.json({ error: "Payment is not refundable." }, { status: 400 });
    }

    const amount = parsed.data.amountINR ?? Number(payment.amount);
    const rz = getRazorpayClient();
    const refund = await rz.payments.refund(payment.razorpayPaymentId, {
      amount: Math.round(amount * 100),
      notes: { reason: parsed.data.reason || "Admin refund" },
    });

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "REFUNDED",
        refundId: refund.id,
        refundAmount: amount,
      },
    });
    await prisma.booking.update({
      where: { id: payment.bookingId },
      data: { paymentStatus: "REFUNDED" },
    });

    await logActivity({
      userId: admin.id,
      role: admin.role,
      action: "PAYMENT_REFUNDED",
      entityType: "Payment",
      entityId: payment.id,
      details: { refundId: refund.id, amount },
    });

    return NextResponse.json({ ok: true, refundId: refund.id });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Refund failed." }, { status: 500 });
  }
}
