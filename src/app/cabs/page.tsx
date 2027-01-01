import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { BookingBox } from "@/components/booking/BookingBox";
import { getPublicVehicleCategories, getPublicPackages } from "@/lib/public-data";
import { getBrandConfig, getFeatureFlags } from "@/lib/settings";
import { formatINR } from "@/lib/utils";
import { PlaneLanding, MapPinned, ArrowRightLeft, Globe2, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Cab Services — Airport, Local, One-Way & All India Taxi",
  description:
    "Book clean AC cabs for Jaipur Airport pickup & drop, local sightseeing, one-way, round-trip, and All India outstation travel with Razzpurohit Tours & Travels.",
};

export const dynamic = "force-dynamic";

export default async function CabsPage({
  searchParams,
}: {
  searchParams: Promise<{ vehicle?: string; type?: string }>;
}) {
  const sp = await searchParams;
  const [brand, flags, categories, packages] = await Promise.all([
    getBrandConfig(),
    getFeatureFlags(),
    getPublicVehicleCategories(),
    getPublicPackages(),
  ]);

  const selectedCat = categories.find((c) => c.slug === sp.vehicle)?.id;
  const defaultType = (["AIRPORT", "LOCAL", "ONE_WAY", "ROUND_TRIP", "ALL_INDIA"].includes(
    sp.type || ""
  )
    ? sp.type
    : "ONE_WAY") as "AIRPORT" | "LOCAL" | "ONE_WAY" | "ROUND_TRIP" | "ALL_INDIA";

  const cabServices = [
    {
      id: "airport",
      icon: PlaneLanding,
      title: "Jaipur Airport Pickup & Drop",
      desc: "Punctual 24×7 transfers for Jaipur International Airport (JAI) with flight timing coordination.",
    },
    {
      id: "local",
      icon: MapPinned,
      title: "Local Sightseeing (Jaipur)",
      desc: "Comfortable half-day and full-day AC cab options covering Amber Fort, Hawa Mahal, City Palace & more.",
    },
    {
      id: "outstation",
      icon: ArrowRightLeft,
      title: "One-Way & Round Trip Cabs",
      desc: "Transparent highway travel across Rajasthan and neighbouring states with driver allowance shown upfront.",
    },
    {
      id: "all-india",
      icon: Globe2,
      title: "All India Outstation Taxi",
      desc: "Reliable pan-India chauffeur-driven cars for corporate trips, weddings, family visits & pilgrimages.",
    },
  ];

  return (
    <PublicShell>
      <section className="bg-navy-jali py-14 text-white">
        <div className="container-royal">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/50 bg-navy-900 px-3 py-1 text-xs font-semibold text-gold-300">
            <ShieldCheck className="h-3.5 w-3.5" /> Clean AC Cabs • 24×7 Dispatch
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">
            Cab & Taxi Services
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-ivory-warm/85 sm:text-base">
            Jaipur Airport pickup & drop, local city tours, one-way, round-trip, and All India outstation
            cabs. Toll tax, parking, and interstate permits are shown separately at actuals.
          </p>
        </div>
      </section>

      <section className="container-royal -mt-8 pb-12 relative z-10">
        <BookingBox
          defaultTab="CAB"
          defaultCabTripType={defaultType}
          defaultVehicleCategoryId={selectedCat}
          vehicleCategories={categories}
          packages={packages}
          phone={brand.phone}
          whatsapp={brand.whatsapp}
          googleMapsEnabled={flags.googleMapsEnabled}
        />
      </section>

      <section className="container-royal pb-16">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {cabServices.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.id} id={s.id} className="card-royal p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-lg font-bold text-navy-950">{s.title}</h2>
                <p className="mt-1.5 text-sm text-navy-600">{s.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Transparent Rate Card Table */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-ivory-border bg-white shadow-sm">
          <div className="border-b border-ivory-border bg-navy-950 px-6 py-4 text-white">
            <h2 className="font-display text-xl font-bold text-gold-300">Indicative Rate Card</h2>
            <p className="text-xs text-ivory-warm/75">
              Tolls, parking & interstate permits are billed separately at actuals. Unconfigured routes show Get Quote.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory-warm text-xs uppercase tracking-wider text-navy-700">
                <tr>
                  <th className="px-6 py-3">Vehicle Category</th>
                  <th className="px-6 py-3">Seating</th>
                  <th className="px-6 py-3">Per KM</th>
                  <th className="px-6 py-3">Airport Transfer</th>
                  <th className="px-6 py-3">Local (8h/80km)</th>
                  <th className="px-6 py-3">Driver Allowance/Day</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-border">
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td className="px-6 py-4 font-bold text-navy-950">{c.nameEn}</td>
                    <td className="px-6 py-4 text-navy-700">{c.seatingLabel}</td>
                    <td className="px-6 py-4 font-semibold text-navy-900">
                      {c.ratePerKm ? `${formatINR(c.ratePerKm)}/km` : "Get Quote"}
                    </td>
                    <td className="px-6 py-4 font-semibold text-navy-900">
                      {formatINR(c.airportBaseFare)}
                    </td>
                    <td className="px-6 py-4 font-semibold text-navy-900">
                      {formatINR(c.localPackage8h80km)}
                    </td>
                    <td className="px-6 py-4 font-semibold text-navy-900">
                      {formatINR(c.driverAllowancePerDay)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
