import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { TrackBookingClient } from "@/components/booking/TrackBookingClient";

export const metadata: Metadata = {
  title: "Track Booking & Cancellation Request",
  description: "Check live booking status, assigned chauffeur details, download quotation PDF, or request cancellation.",
};
export const dynamic = "force-dynamic";

export default function TrackPage() {
  return (
    <PublicShell>
      <section className="bg-navy-jali py-14 text-white">
        <div className="container-royal text-center">
          <h1 className="font-display text-3xl font-bold sm:text-5xl">Track Your Booking</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-ivory-warm/85">
            Enter your reference ID and registered phone number to view status or submit a cancellation request.
          </p>
        </div>
      </section>
      <section className="container-royal py-12">
        <TrackBookingClient />
      </section>
    </PublicShell>
  );
}
