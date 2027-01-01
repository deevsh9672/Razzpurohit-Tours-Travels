import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { AccountClient } from "@/components/account/AccountClient";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default function AccountPage() {
  return (
    <PublicShell>
      <section className="bg-navy-jali py-10 text-white">
        <div className="container-royal">
          <h1 className="font-display text-3xl font-bold">Customer Account</h1>
          <p className="text-sm text-ivory-warm/80">Manage bookings, PDFs, saved travellers, wishlist, and referrals.</p>
        </div>
      </section>
      <section className="container-royal py-10">
        <AccountClient />
      </section>
    </PublicShell>
  );
}
