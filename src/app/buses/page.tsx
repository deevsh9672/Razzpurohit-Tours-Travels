import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { BusesBrowserClient } from "@/components/buses/BusesBrowserClient";

export const metadata: Metadata = {
  title: "Bus Booking — 28+ AC Volvo, Sleeper & Tourist Coach Buses from Jaipur",
  description:
    "Browse 28 AC Sleeper, Volvo Multi-Axle, BharatBenz, and Mini Coach tourist buses from Jaipur with full amenities, timings, live seat picker, and UPI checkout.",
};

export const dynamic = "force-dynamic";

export default function BusesPage() {
  return (
    <PublicShell>
      <section className="bg-navy-jali pb-20 pt-14 text-white">
        <div className="container-royal">
          <span className="inline-flex rounded-full border border-gold-400/50 px-3 py-1 text-xs font-semibold text-gold-300">
            28 Buses • Full Facilities & Seat Picker • Demo Schedule
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">Bus Booking</h1>
          <p className="mt-3 max-w-2xl text-sm text-ivory-warm/85 sm:text-base">
            Compare Volvo Multi-Axle, BharatBenz AC Sleeper, AC Seater, and Dharmik Yatra Mini Coaches with complete facilities, boarding points, interactive seat selection, and checkout.
          </p>
        </div>
      </section>

      <section className="container-royal pb-16">
        <BusesBrowserClient />
      </section>
    </PublicShell>
  );
}
