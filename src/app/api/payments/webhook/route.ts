import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { logServerError } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventType = event?.event;
    const entity = event?.payload?.payment?.entity;
    const orderId = entity?.order_id;
    const paymentId = entity?.id;

    if (eventType === "payment.captured" && orderId) {
      const payment = await prisma.payment.findUnique({
        where: { razorpayOrderId: orderId },
        include: { booking: true },
      });
      if (payment && payment.status !== "VERIFIED") {
        await prisma.$transaction(async (tx) => {
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              razorpayPaymentId: paymentId,
              method: entity?.method || null,
              status: "VERIFIED",
              webhookPayloadJson: rawBody.slice(0, 4000),
            },
          });
          const newPaid = Number(payment.booking.paidAmount) + Number(payment.amount);
          const total = Number(payment.booking.totalAmount ?? newPaid);
          await tx.booking.update({
            where: { id: payment.bookingId },
            data: {
              paidAmount: newPaid,
              paymentStatus: newPaid >= total ? "PAID" : "PARTIAL",
            },
          });
        });
      }
    }

    if (eventType === "payment.failed" && orderId) {
      await prisma.payment.updateMany({
        where: { razorpayOrderId: orderId, status: "CREATED" },
        data: { status: "FAILED", webhookPayloadJson: rawBody.slice(0, 4000) },
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    logServerError("POST /api/payments/webhook", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
