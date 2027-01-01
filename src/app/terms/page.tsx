import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata: Metadata = { title: "Terms & Conditions" };
export default function TermsPage() {
  return (
    <PublicShell>
      <div className="container-royal max-w-3xl py-14 space-y-5 text-sm leading-relaxed text-navy-700">
        <h1 className="font-display text-3xl font-bold text-navy-950 sm:text-4xl">Terms & Conditions</h1>
        <p>By submitting an enquiry or booking with Razzpurohit Tours & Travels, you agree to the following service terms:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>All cab fare estimates are calculated from admin-configured rates and exclude toll tax, parking charges, and interstate entry permits unless explicitly written in a quotation.</li>
          <li>Night driving charges and driver allowances apply as disclosed in your quotation.</li>
          <li>Flight, train, bus, and hotel bookings are enquiry-based; final ticketing is subject to partner availability and revised fares at the time of issuance.</li>
          <li>Passengers are responsible for valid government photo ID during interstate travel, hotel check-ins, and rail/air journeys.</li>
          <li>Disputes are subject to Jaipur, Rajasthan jurisdiction.</li>
        </ul>
      </div>
    </PublicShell>
  );
}
