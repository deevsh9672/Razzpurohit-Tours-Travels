import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { HotelsBrowserClient } from "@/components/hotels/HotelsBrowserClient";

export const metadata: Metadata = {
  title: "Hotel Booking — Rajasthan & All India Heritage, Family & Yatra Hotels",
  description:
    "Browse curated hotels across Jaipur, Udaipur, Jaisalmer, Jodhpur, Pushkar, Khatu Shyam Ji, Agra & Delhi with automatic room & night calculation and instant checkout.",
};

export const dynamic = "force-dynamic";

export default function HotelsPage() {
  return (
    <PublicShell>
      <section className="bg-navy-jali pb-20 pt-14 text-white">
        <div className="container-royal">
          <span className="inline-flex rounded-full border border-gold-400/50 px-3 py-1 text-xs font-semibold text-gold-300">
            Instant Room & Night Calculator • Demo Inventory
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">Hotel Booking</h1>
          <p className="mt-3 max-w-2xl text-sm text-ivory-warm/85 sm:text-base">
            Explore heritage havelis, lakefront resorts, airport hotels & pure-veg yatra stays across Rajasthan and India. Select check-in/out dates and room count for automatic pricing and checkout.
          </p>
        </div>
      </section>

      <section className="container-royal pb-16">
        <HotelsBrowserClient />
      </section>
    </PublicShell>
  );
}
