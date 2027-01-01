import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata: Metadata = { title: "Cancellation & Refund Policy" };
export default function CancellationRefundPage() {
  return (
    <PublicShell>
      <div className="container-royal max-w-3xl py-14 space-y-5 text-sm leading-relaxed text-navy-700">
        <h1 className="font-display text-3xl font-bold text-navy-950 sm:text-4xl">Cancellation & Refund Policy</h1>
        <ul className="list-disc space-y-2 pl-5">
          <li>Cancellation requests can be submitted from the Track Booking page or by calling/WhatsApping <strong>9079053287</strong>.</li>
          <li>Refund eligibility for advance payments depends on how close to the pickup time the request is received and any non-refundable third-party bookings (flights, trains, buses, hotels).</li>
          <li>Approved Razorpay refunds are initiated back to the original payment method and typically reflect within 5–7 business days depending on your bank.</li>
          <li>For custom tours and peak Dharmik Yatra dates, exact cancellation terms are clearly stated on your written quotation.</li>
        </ul>
      </div>
    </PublicShell>
  );
}
