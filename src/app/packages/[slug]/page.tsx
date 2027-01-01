import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPin, Clock, CheckCircle2, XCircle, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { BookingBox } from "@/components/booking/BookingBox";
import { WishlistButton } from "@/components/packages/WishlistButton";
import { getPublicPackageBySlug, getPublicPackages, getPublicVehicleCategories } from "@/lib/public-data";
import { getBrandConfig, getFeatureFlags } from "@/lib/settings";
import { formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await getPublicPackageBySlug(slug);
  if (!pkg) return { title: "Package Not Found" };
  return {
    title: pkg.metaTitle || pkg.titleEn,
    description: pkg.metaDesc || pkg.summaryEn,
    openGraph: {
      title: pkg.titleEn,
      description: pkg.summaryEn,
      images: pkg.imageUrl ? [{ url: pkg.imageUrl }] : [],
    },
  };
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [pkg, allPackages, categories, brand, flags] = await Promise.all([
    getPublicPackageBySlug(slug),
    getPublicPackages(),
    getPublicVehicleCategories(),
    getBrandConfig(),
    getFeatureFlags(),
  ]);

  if (!pkg) notFound();

  return (
    <PublicShell>
      {/* Banner */}
      <section className="relative h-72 overflow-hidden bg-navy-950 text-white sm:h-96">
        <img
          src={pkg.imageUrl || "/images/dest-dharmik.jpg"}
          alt={pkg.titleEn}
          className="h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-transparent" />
        <div className="container-royal relative z-10 flex h-full flex-col justify-end pb-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-gold-gradient px-3 py-1 text-xs font-bold text-navy-950">
              {pkg.category.replace("_", " ")}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-navy-900/80 px-3 py-1 text-xs font-semibold text-ivory-warm">
              <Clock className="h-3.5 w-3.5 text-gold-400" /> {pkg.durationDays} Days / {pkg.durationNights} Nights
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold sm:text-5xl">{pkg.titleEn}</h1>
              <p className="mt-1 text-sm text-gold-200">{pkg.titleHi}</p>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-ivory-warm/90">
                <MapPin className="h-4 w-4 text-gold-400" /> {pkg.destinations}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <WishlistButton packageId={pkg.id} />
              <div className="rounded-2xl border border-gold-400/40 bg-navy-900/85 px-5 py-3 text-right backdrop-blur">
                <p className="text-[11px] uppercase tracking-wider text-gold-300">Starting Fare</p>
                <p className="font-display text-2xl font-bold text-white">
                  {pkg.priceFrom ? formatINR(pkg.priceFrom) : "Get Quote"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-royal py-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <div className="card-royal p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-navy-950">Tour Overview</h2>
              <p className="mt-3 leading-relaxed text-navy-700">{pkg.summaryEn}</p>
              <p className="mt-2 text-sm leading-relaxed text-navy-500">{pkg.summaryHi}</p>
              {pkg.highlights.length > 0 && (
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {pkg.highlights.map((h) => (
                    <div key={h} className="flex items-center gap-2 text-sm text-navy-800">
                      <Sparkles className="h-4 w-4 text-gold-600 shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Day-wise Itinerary */}
            <div className="card-royal p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-navy-950">Day-Wise Itinerary</h2>
              <div className="mt-6 space-y-5">
                {pkg.itinerary.map((day) => (
                  <div
                    key={day.day}
                    className="relative rounded-2xl border border-ivory-border bg-ivory p-5"
                  >
                    <span className="inline-flex rounded-full bg-navy-900 px-3 py-1 text-xs font-bold text-gold-300">
                      Day {day.day}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-bold text-navy-950">
                      {day.titleEn}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-navy-700">{day.descEn}</p>
                    {day.descHi && (
                      <p className="mt-1 text-xs text-navy-500">{day.descHi}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Inclusions & Exclusions */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="card-royal p-6">
                <h3 className="font-display text-lg font-bold text-navy-950">Inclusions</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-navy-700">
                  {pkg.inclusions.map((i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{i}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card-royal p-6">
                <h3 className="font-display text-lg font-bold text-navy-950">Exclusions</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-navy-700">
                  {pkg.exclusions.map((e) => (
                    <li key={e} className="flex items-start gap-2">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-gold-400/40 bg-white p-6 shadow-royal">
              <h3 className="font-display text-xl font-bold text-navy-950">Enquire This Package</h3>
              <p className="mt-1.5 text-xs text-navy-600">
                Fully customizable starting from {pkg.startingCity}. Submit details below to get a tailored quote.
              </p>
              <a href="#book-package" className="btn-gold mt-4 w-full">
                Fill Booking Form
              </a>
              <p className="mt-3 text-center text-xs text-navy-500">
                Or call / WhatsApp <strong>{brand.phone}</strong> (24×7)
              </p>
            </div>
          </aside>
        </div>

        <div id="book-package" className="mt-14">
          <h2 className="mb-5 font-display text-2xl font-bold text-navy-950">
            Request Quote for {pkg.titleEn}
          </h2>
          <BookingBox
            defaultTab="TOUR"
            defaultPackageId={pkg.id}
            vehicleCategories={categories}
            packages={allPackages}
            phone={brand.phone}
            whatsapp={brand.whatsapp}
            googleMapsEnabled={flags.googleMapsEnabled}
          />
        </div>
      </section>
    </PublicShell>
  );
}
