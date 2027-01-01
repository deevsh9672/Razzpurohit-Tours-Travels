import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { InlineTrainBrowser } from "@/components/booking/InlineAllTabsBrowsers";

export const metadata: Metadata = {
  title: "Train Booking — 16+ Trains from Jaipur (JP) with Class Availability",
  description:
    "Browse Vande Bharat, Shatabdi, Rajdhani & Superfast trains from Jaipur Junction with IRCTC-style class fare boxes, quotas, and checkout.",
};

export const dynamic = "force-dynamic";

export default function TrainsPage() {
  return (
    <PublicShell>
      <section className="bg-navy-jali pb-16 pt-14 text-white">
        <div className="container-royal">
          <span className="inline-flex rounded-full border border-gold-400/50 px-3 py-1 text-xs font-semibold text-gold-300">
            16 Trains • Vande Bharat / Shatabdi / Rajdhani • Demo Schedule
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">Train Booking</h1>
          <p className="mt-3 max-w-2xl text-sm text-ivory-warm/85 sm:text-base">
            View train numbers, timings, running days, pantry info, and clickable class fare boxes (`SL`, `3A`, `2A`, `1A`, `CC`, `EC`). Select any class to proceed to checkout.
          </p>
        </div>
      </section>
      <section className="container-royal py-10">
        <InlineTrainBrowser fullPage />
      </section>
    </PublicShell>
  );
}
