import React from "react";
import { PublicShell } from "@/components/layout/PublicShell";
import { BookingBox } from "@/components/booking/BookingBox";
import { getPublicVehicleCategories, getPublicPackages } from "@/lib/public-data";
import { getBrandConfig, getFeatureFlags } from "@/lib/settings";
import { Info } from "lucide-react";

export async function ServiceEnquiryPage({
  kind,
  title,
  subtitle,
  highlights,
}: {
  kind: "FLIGHT" | "TRAIN" | "BUS" | "HOTEL";
  title: string;
  subtitle: string;
  highlights: string[];
}) {
  const [brand, flags, categories, packages] = await Promise.all([
    getBrandConfig(),
    getFeatureFlags(),
    getPublicVehicleCategories(),
    getPublicPackages(),
  ]);

  return (
    <PublicShell>
      <section className="bg-navy-jali py-14 text-white">
        <div className="container-royal">
          <span className="inline-flex rounded-full border border-gold-400/50 px-3 py-1 text-xs font-semibold text-gold-300">
            Enquiry-Based Travel Desk
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-sm text-ivory-warm/85 sm:text-base">{subtitle}</p>
        </div>
      </section>

      <section className="container-royal -mt-8 relative z-10 pb-16 space-y-8">
        <BookingBox
          defaultTab={kind}
          vehicleCategories={categories}
          packages={packages}
          phone={brand.phone}
          whatsapp={brand.whatsapp}
          googleMapsEnabled={flags.googleMapsEnabled}
        />

        <div className="grid gap-4 md:grid-cols-3">
          {highlights.map((h) => (
            <div key={h} className="card-royal p-5 text-sm font-medium text-navy-800">
              {h}
            </div>
          ))}
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-gold-300/70 bg-gold-50 p-5 text-sm text-navy-800">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" />
          <p>
            No live third-party API fares are invented or displayed here. Once you submit your enquiry,
            our team checks real availability through authorised channels and shares a verified quote
            before confirmation.
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
