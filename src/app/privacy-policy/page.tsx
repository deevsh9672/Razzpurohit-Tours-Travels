import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata: Metadata = { title: "Privacy Policy" };
export default function PrivacyPolicyPage() {
  return (
    <PublicShell>
      <div className="container-royal max-w-3xl py-14 space-y-5 text-sm leading-relaxed text-navy-700">
        <h1 className="font-display text-3xl font-bold text-navy-950 sm:text-4xl">Privacy Policy</h1>
        <p>Razzpurohit Tours & Travels respects your privacy. Information submitted through booking enquiries, account registration, or contact forms is used solely to coordinate your travel services, send confirmations, issue quotations/invoices, and provide 24×7 support.</p>
        <h2 className="font-display text-xl font-bold text-navy-950">Information We Collect</h2>
        <p>Name, phone number, email address, pickup/drop locations, travel dates, passenger counts, and optional GST or saved traveller details. Driver GPS location is captured only during active trips with explicit driver consent.</p>
        <h2 className="font-display text-xl font-bold text-navy-950">Security & Payments</h2>
        <p>Passwords are stored as salted bcrypt hashes. Online payments, when enabled, are processed via Razorpay with server-side signature verification; we do not store card or UPI PIN credentials.</p>
        <h2 className="font-display text-xl font-bold text-navy-950">Contact</h2>
        <p>For data access or deletion requests, call or WhatsApp <strong>9079053287</strong>.</p>
      </div>
    </PublicShell>
  );
}
