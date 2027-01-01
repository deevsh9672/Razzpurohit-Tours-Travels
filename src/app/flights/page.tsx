import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { InlineFlightBrowser } from "@/components/booking/InlineAllTabsBrowsers";

export const metadata: Metadata = {
  title: "Flight Booking — 16+ Flights from Jaipur (JAI) Across India & Dubai",
  description:
    "Browse domestic and international flights from Jaipur with IndiGo, Air India, Akasa Air & Air India Express. Instant cabin-class pricing and UPI checkout.",
};

export const dynamic = "force-dynamic";

export default function FlightsPage() {
  return (
    <PublicShell>
      <section className="bg-navy-jali pb-16 pt-14 text-white">
        <div className="container-royal">
          <span className="inline-flex rounded-full border border-gold-400/50 px-3 py-1 text-xs font-semibold text-gold-300">
            16 Flights • Economy / Premium / Business • Demo Schedule
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">Flight Booking</h1>
          <p className="mt-3 max-w-2xl text-sm text-ivory-warm/85 sm:text-base">
            Compare non-stop and 1-stop flights from Jaipur (JAI) with baggage, meal, and refundability details. Instant fare calculation and checkout.
          </p>
        </div>
      </section>
      <section className="container-royal py-10">
        <InlineFlightBrowser fullPage />
      </section>
    </PublicShell>
  );
}
