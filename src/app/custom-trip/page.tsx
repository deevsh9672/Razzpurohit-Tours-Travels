import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { CustomTripBuilderClient } from "@/components/booking/CustomTripBuilderClient";
import { getBrandConfig } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Custom Trip Builder",
  description: "Design your own multi-city Rajasthan, Dharmik Yatra, or All India itinerary and get a transparent custom quote.",
};
export const dynamic = "force-dynamic";

export default async function CustomTripPage() {
  const brand = await getBrandConfig();
  return (
    <PublicShell>
      <section className="bg-navy-jali py-14 text-white">
        <div className="container-royal">
          <span className="inline-flex rounded-full border border-gold-400/50 px-3 py-1 text-xs font-semibold text-gold-300">
            Tailor-Made Journeys
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">Custom Trip Builder</h1>
          <p className="mt-2 max-w-2xl text-sm text-ivory-warm/85 sm:text-base">
            Add your preferred cities, pilgrimage stops, and nights — we will send a custom plan with clear pricing.
          </p>
        </div>
      </section>
      <section className="container-royal py-12">
        <CustomTripBuilderClient whatsapp={brand.whatsapp} />
      </section>
    </PublicShell>
  );
}
