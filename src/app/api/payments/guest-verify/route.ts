import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyRazorpayPaymentSignature } from "@/lib/razorpay";
import { dispatchBookingAlert } from "@/lib/notifications";
import { logActivity } from "@/lib/audit";
import { buildWhatsAppUrl } from "@/lib/utils";

const guestVerifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  referenceId: z.string().min(1),
  customerName: z.string().min(1),
  customerPhone: z.string().min(6),
  serviceType: z.string().min(1),
  title: z.string().optional(),
  amountPaid: z.number().positive(),
  totalAmount: z.number().positive(),
  gstAmount: z.number().min(0).default(0),
  discountAmount: z.number().min(0).default(0),
});

export async function POST(req: Request) {
  try {
    const parsed = guestVerifySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid Razorpay verification payload." }, { status: 400 });
    }

    const d = parsed.data;
    const valid = verifyRazorpayPaymentSignature({
      orderId: d.razorpay_order_id,
      paymentId: d.razorpay_payment_id,
      signature: d.razorpay_signature,
    });
    if (!valid) {
      return NextResponse.json({ error: "Razorpay signature verification failed." }, { status: 400 });
    }

    let persisted = false;
    try {
      const payment = await prisma.payment.findUnique({
        where: { razorpayOrderId: d.razorpay_order_id },
        include: { booking: true },
      });
      if (payment && payment.status !== "VERIFIED") {
        await prisma.$transaction(async (tx) => {
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              razorpayPaymentId: d.razorpay_payment_id,
              razorpaySignature: d.razorpay_signature,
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
          action: "RAZORPAY_PAYMENT_VERIFIED",
          entityType: "Payment",
          entityId: payment.id,
          details: { razorpay_payment_id: d.razorpay_payment_id, amount: Number(payment.amount), referenceId: d.referenceId },
        }).catch(() => undefined);

        dispatchBookingAlert({
          event: "PAYMENT_RECEIVED",
          referenceId: payment.booking.referenceId,
          customerName: payment.booking.customerName,
          customerPhone: payment.booking.customerPhone,
          customerEmail: payment.booking.customerEmail,
          serviceType: payment.booking.serviceType,
          summary: `Verified INR ${Number(payment.amount).toFixed(2)} via Razorpay (${d.razorpay_payment_id}).`,
        }).catch(() => undefined);
      }
      persisted = Boolean(payment);
    } catch (dbErr) {
      console.warn("[razorpay-guest-verify] DB unavailable; signature verified:", dbErr instanceof Error ? dbErr.message : dbErr);
    }

    const whatsappNum = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919079053287";
    const balance = Math.max(0, Math.round((d.totalAmount - d.amountPaid) * 100) / 100);
    const whatsappUrl = buildWhatsAppUrl(
      whatsappNum,
      [
        `Namaste Razzpurohit Tours & Travels!`,
        `Razorpay Payment Confirmed`,
        `Ref ID: ${d.referenceId}`,
        `Payment ID: ${d.razorpay_payment_id}`,
        `Service: ${d.title || d.serviceType}`,
        `Guest: ${d.customerName} (${d.customerPhone})`,
        `Total: INR ${d.totalAmount.toFixed(2)} | Paid: INR ${d.amountPaid.toFixed(2)} | Balance: INR ${balance.toFixed(2)}`,
      ].join("\n")
    );

    return NextResponse.json({
      ok: true,
      persisted,
      booking: {
        referenceId: d.referenceId,
        status: "CONFIRMED",
        paymentStatus: balance <= 0 ? "PAID" : "PARTIAL",
        totalAmount: d.totalAmount,
        paidAmount: d.amountPaid,
        balanceAmount: balance,
        gstAmount: d.gstAmount,
        discountAmount: d.discountAmount,
      },
      paymentRef: d.razorpay_payment_id,
      whatsappUrl,
    });
  } catch (err) {
    console.error("[razorpay-guest-verify] Error:", err);
    return NextResponse.json({ error: "Payment verification error." }, { status: 500 });
  }
}
