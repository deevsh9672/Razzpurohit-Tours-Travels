import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { verifyRazorpayPaymentSignature } from "@/lib/razorpay";
import { dispatchBookingAlert } from "@/lib/notifications";
import { logActivity } from "@/lib/audit";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const parsed = verifySchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid payment verification payload" }, { status: 400 });

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
    const valid = verifyRazorpayPaymentSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });
    if (!valid) {
      return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
    }

    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId: razorpay_order_id },
      include: { booking: true },
    });
    if (!payment) return NextResponse.json({ error: "Payment order not found" }, { status: 404 });

    if (payment.status !== "VERIFIED") {
      await prisma.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignature: razorpay_signature,
            status: "VERIFIED",
          },
        });
        const newPaid = Number(payment.booking.paidAmount) + Number(payment.amount);
        const total = Number(payment.booking.totalAmount ?? newPaid);
        await tx.booking.update({
          where: { id: payment.bookingId },
          data: {
            paidAmount: newPaid,
            paymentStatus: newPaid >= total ? "PAID" : "PARTIAL",
            status: payment.booking.status === "NEW" ? "CONFIRMED" : payment.booking.status,
          },
        });
      });

      await logActivity({
        userId: session.id,
        role: session.role,
        action: "PAYMENT_VERIFIED",
        entityType: "Payment",
        entityId: payment.id,
        details: { razorpay_payment_id, amount: Number(payment.amount) },
      });

      dispatchBookingAlert({
        event: "PAYMENT_RECEIVED",
        referenceId: payment.booking.referenceId,
        customerName: payment.booking.customerName,
        customerPhone: payment.booking.customerPhone,
        customerEmail: payment.booking.customerEmail,
        serviceType: payment.booking.serviceType,
        summary: `Received INR ${Number(payment.amount).toFixed(2)} via Razorpay (${razorpay_payment_id}).`,
      }).catch(() => undefined);
    }

    return NextResponse.json({ ok: true, referenceId: payment.booking.referenceId });
  } catch {
    return NextResponse.json({ error: "Payment verification error" }, { status: 500 });
  }
}
