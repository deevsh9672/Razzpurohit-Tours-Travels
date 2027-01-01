import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, ArrowRight, Search } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { getPublicPackages } from "@/lib/public-data";
import { formatINR } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tour Packages — Dharmik Yatra, Rajasthan & All India",
  description:
    "Browse customizable day-wise tour packages from Jaipur including Dharmik Yatra, Royal Rajasthan circuits, and All India tours.",
};

export const dynamic = "force-dynamic";

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; days?: string }>;
}) {
  const sp = await searchParams;
  const allPackages = await getPublicPackages(sp.category);
  const query = (sp.q || "").trim().toLowerCase();
  const maxDays = sp.days ? Number(sp.days) : 0;

  const filtered = allPackages.filter((p) => {
    const matchesQ =
      !query ||
      p.titleEn.toLowerCase().includes(query) ||
      p.titleHi.toLowerCase().includes(query) ||
      p.destinations.toLowerCase().includes(query);
    const matchesDays = !maxDays || p.durationDays <= maxDays;
    return matchesQ && matchesDays;
  });

  const tabs = [
    { key: "", label: "All Packages" },
    { key: "DHARMIK_YATRA", label: "Dharmik Yatra" },
    { key: "RAJASTHAN", label: "Rajasthan Tours" },
    { key: "ALL_INDIA", label: "All India Tours" },
  ];

  return (
    <PublicShell>
      <section className="bg-navy-jali py-14 text-white">
        <div className="container-royal flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex rounded-full border border-gold-400/50 px-3 py-1 text-xs font-semibold text-gold-300">
              Customizable Itineraries
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">Tour Packages</h1>
            <p className="mt-2 max-w-2xl text-sm text-ivory-warm/85 sm:text-base">
              Dharmik Yatra, Royal Rajasthan circuits, and All India holidays starting from Jaipur.
            </p>
          </div>
          <Link href="/custom-trip" className="btn-gold shrink-0">
            Custom Trip Builder
          </Link>
        </div>
      </section>

      <section className="container-royal py-10">
        {/* Filters */}
        <div className="flex flex-col gap-4 rounded-2xl border border-ivory-border bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => {
              const active = (sp.category || "") === t.key;
              return (
                <Link
                  key={t.key || "all"}
                  href={t.key ? `/packages?category=${t.key}` : "/packages"}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-navy-900 text-gold-200"
                      : "border border-ivory-border bg-ivory text-navy-700 hover:border-gold-400"
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </div>
          <form method="GET" action="/packages" className="flex flex-wrap items-center gap-2">
            {sp.category && <input type="hidden" name="category" value={sp.category} />}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-navy-400" />
              <input
                name="q"
                defaultValue={sp.q || ""}
                placeholder="Search destination..."
                className="input-royal py-2 pl-9 text-xs sm:w-52"
              />
            </div>
            <select name="days" defaultValue={sp.days || ""} className="input-royal py-2 text-xs sm:w-36">
              <option value="">Any Duration</option>
              <option value="2">Up to 2 Days</option>
              <option value="4">Up to 4 Days</option>
              <option value="7">Up to 7 Days</option>
            </select>
            <button type="submit" className="btn-navy py-2 text-xs">
              Filter
            </button>
          </form>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-gold-300 bg-white p-12 text-center">
            <h2 className="font-display text-xl font-bold text-navy-950">No matching packages</h2>
            <p className="mt-2 text-sm text-navy-600">
              Try clearing filters or build a fully customized itinerary for your dates.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link href="/packages" className="btn-navy py-2 text-xs">Reset Filters</Link>
              <Link href="/custom-trip" className="btn-gold py-2 text-xs">Build Custom Trip</Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((pkg) => (
              <article key={pkg.id} className="card-royal group flex flex-col overflow-hidden">
                <div className="relative h-52 overflow-hidden bg-navy-900">
                  <img
                    src={pkg.imageUrl || "/images/dest-dharmik.jpg"}
                    alt={pkg.titleEn}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-gold-gradient px-3 py-1 text-[11px] font-bold text-navy-950">
                    {pkg.durationDays}D / {pkg.durationNights}N
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-xl font-bold text-navy-950">{pkg.titleEn}</h2>
                  <p className="mt-1 text-xs font-medium text-gold-700">{pkg.titleHi}</p>
                  <p className="mt-2 flex items-center gap-1 text-xs text-navy-500">
                    <MapPin className="h-3.5 w-3.5 text-gold-600 shrink-0" />
                    <span className="line-clamp-1">{pkg.destinations}</span>
                  </p>
                  <p className="mt-2.5 text-sm text-navy-600 line-clamp-2">{pkg.summaryEn}</p>
                  <div className="mt-auto flex items-center justify-between border-t border-ivory-border pt-4 mt-5">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-navy-500">Starting</p>
                      <p className="font-display text-lg font-bold text-navy-950">
                        {pkg.priceFrom ? formatINR(pkg.priceFrom) : "Get Quote"}
                      </p>
                    </div>
                    <Link href={`/packages/${pkg.slug}`} className="btn-navy px-4 py-2 text-xs">
                      View Details <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PublicShell>
  );
}
