import type { Metadata } from "next";
import Link from "next/link";
import { Users, Briefcase, CheckCircle2, Snowflake } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { getPublicVehicleCategories } from "@/lib/public-data";
import { formatINR } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Vehicles & Fleet — Hatchback, Sedan, SUV, Tempo Traveller & Tourist Buses",
  description:
    "Explore our clean AC fleet in Jaipur including Compact Hatchbacks, Executive Sedans, Premium SUVs, 12–17 seater Tempo Travellers, 27–35 seater Mini Buses, and 45–52 seater Luxury AC Coach Buses.",
};

export const dynamic = "force-dynamic";

export default async function VehiclesPage() {
  const categories = await getPublicVehicleCategories();

  return (
    <PublicShell>
      <section className="bg-navy-jali py-14 text-white">
        <div className="container-royal">
          <span className="inline-flex rounded-full border border-gold-400/50 px-3 py-1 text-xs font-semibold text-gold-300">
            Clean & Maintained Fleet
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">Our Vehicles</h1>
          <p className="mt-3 max-w-2xl text-sm text-ivory-warm/85 sm:text-base">
            From solo airport rides to extended family pilgrimages, travel comfortably with experienced chauffeurs.
          </p>
        </div>
      </section>

      <section className="container-royal py-14 space-y-8">
        {categories.map((cat) => (
          <article key={cat.id} className="card-royal overflow-hidden">
            <div className="grid gap-0 lg:grid-cols-12">
              <div className="relative h-64 lg:col-span-5 lg:h-auto bg-navy-900">
                <img
                  src={cat.imageUrl || "/images/vehicle-sedan.jpg"}
                  alt={cat.nameEn}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col p-6 sm:p-8 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-2xl font-bold text-navy-950 sm:text-3xl">
                    {cat.nameEn}
                  </h2>
                  <span className="badge-gold">
                    <Snowflake className="h-3.5 w-3.5" /> {cat.hasAc ? "AC Comfort" : "Non-AC"}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-gold-700">{cat.subtitleEn}</p>
                <p className="mt-3 text-sm leading-relaxed text-navy-600">{cat.descriptionEn}</p>

                <div className="mt-4 flex flex-wrap gap-5 text-sm font-medium text-navy-800">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-gold-600" /> {cat.seatingLabel}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Briefcase className="h-4 w-4 text-gold-600" /> {cat.luggageLabel}
                  </span>
                </div>

                {cat.features.length > 0 && (
                  <div className="mt-5 grid gap-2 sm:grid-cols-2">
                    {cat.features.map((f) => (
                      <div key={f} className="flex items-center gap-2 text-xs text-navy-700">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-ivory-border pt-5 mt-6">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-navy-500">Outstation Rate</p>
                    <p className="font-display text-2xl font-bold text-navy-950">
                      {cat.ratePerKm ? `${formatINR(cat.ratePerKm)}/km` : "Get Quote"}
                    </p>
                  </div>
                  <Link href={`/cabs?vehicle=${encodeURIComponent(cat.slug)}`} className="btn-gold">
                    Book {cat.nameEn}
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </PublicShell>
  );
}
