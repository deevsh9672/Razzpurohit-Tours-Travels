"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plane,
  TrainFront,
  Car,
  Compass,
  Clock,
  Users,
  Briefcase,
  Luggage,
  UtensilsCrossed,
  ShieldCheck,
  Calendar,
  ArrowRight,
  MapPin,
  CheckCircle2,
  Star,
  Snowflake,
} from "lucide-react";
import {
  DEMO_FLIGHTS,
  FLIGHT_DESTINATIONS,
  DEMO_TRAINS,
  TRAIN_DESTINATIONS,
  type DemoFlightService,
  type DemoTrainService,
  type TrainClassAvailability,
} from "@/lib/travel-catalog";
import { formatINR } from "@/lib/utils";
import { CheckoutModal, type CheckoutOrder } from "@/components/booking/CheckoutModal";
import type { VehicleCategoryOption, PackageOption } from "@/components/booking/BookingBox";

function futureDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

const AIRLINE_COLORS: Record<string, string> = {
  "6E": "bg-indigo-700 text-white",
  AI: "bg-red-700 text-white",
  QP: "bg-orange-600 text-white",
  IX: "bg-teal-700 text-white",
};

const CABIN_MULT = {
  Economy: 1,
  "Premium Economy": 1.45,
  Business: 2.35,
} as const;

export function InlineFlightBrowser({ fullPage = false }: { fullPage?: boolean }) {
  const [dest, setDest] = useState("ALL");
  const [date, setDate] = useState(() => futureDate(5));
  const [cabin, setCabin] = useState<keyof typeof CABIN_MULT>("Economy");
  const [travellers, setTravellers] = useState(1);
  const [stops, setStops] = useState<"ALL" | "0" | "1">("ALL");
  const [checkoutOrder, setCheckoutOrder] = useState<CheckoutOrder | null>(null);

  const visible = useMemo(() => {
    const list = DEMO_FLIGHTS.filter((f) => {
      if (dest !== "ALL" && f.to !== dest) return false;
      if (stops !== "ALL" && String(f.stops) !== stops) return false;
      return true;
    });
    return fullPage ? list : list.slice(0, 7);
  }, [dest, stops, fullPage]);

  function bookFlight(f: DemoFlightService) {
    const perPax = Math.round(f.economyPrice * CABIN_MULT[cabin]);
    const subtotal = perPax * travellers;
    setCheckoutOrder({
      serviceType: "FLIGHT",
      title: `${f.airline} (${f.flightNo}) — ${f.fromCode} → ${f.toCode}`,
      subtitle: `${date} • ${f.departure}–${f.arrival} • ${cabin} • ${travellers} Traveller(s)`,
      imageUrl: "/images/hero-jaipur.jpg",
      pickupLocation: `${f.from} Airport (${f.fromCode})`,
      dropLocation: `${f.to} Airport (${f.toCode})`,
      pickupDate: date,
      pickupTime: f.departure,
      passengers: travellers,
      subtotalAmount: subtotal,
      gstRate: 5,
      lineItems: [{ label: `${travellers} × ${cabin} Fare (${formatINR(perPax)}/pax)`, amount: subtotal }],
      note: `Cabin ${f.baggageCabin} • Check-in ${f.baggageCheckin} • Demo flight schedule.`,
      metadata: { airline: f.airline, flightNo: f.flightNo, cabin, travellers },
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-2xl border border-ivory-border bg-ivory/70 p-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="label-royal flex items-center gap-1"><Plane className="h-3 w-3" /> To (From JAI)</label>
          <select value={dest} onChange={(e) => setDest(e.target.value)} className="input-royal bg-white py-2 text-xs">
            <option value="ALL">All Destinations ({DEMO_FLIGHTS.length})</option>
            {FLIGHT_DESTINATIONS.map((d) => (
              <option key={d} value={d}>Jaipur → {d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-royal flex items-center gap-1"><Calendar className="h-3 w-3" /> Departure</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-royal bg-white py-2 text-xs" />
        </div>
        <div>
          <label className="label-royal">Cabin Class</label>
          <select value={cabin} onChange={(e) => setCabin(e.target.value as any)} className="input-royal bg-white py-2 text-xs">
            <option value="Economy">Economy</option>
            <option value="Premium Economy">Premium Economy (1.45×)</option>
            <option value="Business">Business Class (2.35×)</option>
          </select>
        </div>
        <div>
          <label className="label-royal flex items-center gap-1"><Users className="h-3 w-3" /> Travellers</label>
          <select value={travellers} onChange={(e) => setTravellers(Number(e.target.value))} className="input-royal bg-white py-2 text-xs">
            {[1, 2, 3, 4, 5, 6, 8, 9].map((n) => (
              <option key={n} value={n}>{n} Adult{n > 1 ? "s" : ""}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-royal">Stops</label>
          <select value={stops} onChange={(e) => setStops(e.target.value as any)} className="input-royal bg-white py-2 text-xs">
            <option value="ALL">All Flights</option>
            <option value="0">Non-Stop Only</option>
            <option value="1">1 Stop</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-bold text-navy-900">
          Showing {visible.length} of {DEMO_FLIGHTS.length} Flights — {cabin} × {travellers} Traveller{travellers > 1 ? "s" : ""}
        </p>
        {!fullPage && (
          <Link href="/flights" className="inline-flex items-center gap-1 font-bold text-navy-900 hover:text-gold-700">
            View All {DEMO_FLIGHTS.length} Flights <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <div className={`space-y-2.5 ${fullPage ? "" : "max-h-[500px] overflow-y-auto pr-1"}`}>
        {visible.map((f) => {
          const unit = Math.round(f.economyPrice * CABIN_MULT[cabin]);
          const total = unit * travellers;
          return (
            <article key={f.id} className="overflow-hidden rounded-2xl border border-ivory-border bg-white shadow-sm transition hover:border-gold-400">
              <div className="grid gap-3 p-4 lg:grid-cols-12 lg:items-center">
                {/* Airline */}
                <div className="flex items-center gap-3 lg:col-span-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold shadow ${AIRLINE_COLORS[f.airlineCode] || "bg-navy-900 text-gold-200"}`}>
                    {f.airlineCode}
                  </div>
                  <div>
                    <p className="font-display text-base font-bold text-navy-950">{f.airline}</p>
                    <p className="text-[11px] text-navy-500">{f.flightNo} • {f.aircraft}</p>
                  </div>
                </div>

                {/* Timing */}
                <div className="flex items-center justify-between gap-2 lg:col-span-4">
                  <div>
                    <p className="text-lg font-bold text-navy-950">{f.departure}</p>
                    <p className="text-[11px] font-semibold text-navy-600">{f.fromCode}</p>
                  </div>
                  <div className="flex-1 px-2 text-center">
                    <p className="text-[10px] font-semibold text-navy-500">{f.duration}</p>
                    <div className="my-1 h-0.5 w-full bg-gradient-to-r from-navy-200 via-gold-500 to-navy-200" />
                    <p className="text-[10px] font-bold text-emerald-700">
                      {f.stops === 0 ? "Non-stop" : `1 stop (${f.stopCity})`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-navy-950">{f.arrival}</p>
                    <p className="text-[11px] font-semibold text-navy-600">{f.toCode}</p>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-1.5 text-[10px] lg:col-span-2">
                  <span className="inline-flex items-center gap-0.5 rounded bg-ivory-warm px-2 py-0.5 font-semibold text-navy-700">
                    <Luggage className="h-3 w-3 text-gold-600" /> {f.baggageCheckin}
                  </span>
                  {f.mealIncluded && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">
                      <UtensilsCrossed className="h-3 w-3" /> Meal
                    </span>
                  )}
                  <span className={`rounded px-2 py-0.5 font-bold ${f.refundable ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                    {f.refundable ? "Refundable" : "Saver"}
                  </span>
                  {f.badge && (
                    <span className="rounded bg-gold-100 px-2 py-0.5 font-bold text-gold-800">{f.badge}</span>
                  )}
                </div>

                {/* Price + CTA */}
                <div className="flex items-center justify-between gap-3 border-t border-ivory-border pt-2.5 lg:col-span-3 lg:justify-end lg:border-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <p className="text-[10px] text-navy-500">{formatINR(unit)}/pax</p>
                    <p className="font-display text-xl font-bold text-navy-950">{formatINR(total)}</p>
                    <p className="text-[10px] text-rose-600 font-semibold">{f.seatsLeft} seats left</p>
                  </div>
                  <button type="button" onClick={() => bookFlight(f)} className="btn-gold px-4 py-2 text-xs">
                    Book & Pay
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <p className="flex items-center justify-between text-[11px] text-navy-500">
        <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-gold-600" /> Demo flight schedule & fares • Real GDS API adapter ready</span>
        {!fullPage && (
          <Link href="/flights" className="btn-navy py-2 text-xs">Explore All Flights <ArrowRight className="h-3.5 w-3.5" /></Link>
        )}
      </p>

      <CheckoutModal order={checkoutOrder} onClose={() => setCheckoutOrder(null)} />
    </div>
  );
}

export function InlineTrainBrowser({ fullPage = false }: { fullPage?: boolean }) {
  const [dest, setDest] = useState("ALL");
  const [date, setDate] = useState(() => futureDate(4));
  const [passengers, setPassengers] = useState(1);
  const [quota, setQuota] = useState("General");
  const [checkoutOrder, setCheckoutOrder] = useState<CheckoutOrder | null>(null);

  const visible = useMemo(() => {
    const list = dest === "ALL" ? DEMO_TRAINS : DEMO_TRAINS.filter((t) => t.to === dest);
    return fullPage ? list : list.slice(0, 7);
  }, [dest, fullPage]);

  function bookTrain(trn: DemoTrainService, cls: TrainClassAvailability) {
    const quotaExtra = quota === "Tatkal (Demo)" ? 200 : 0;
    const unit = cls.fare + quotaExtra;
    const subtotal = unit * passengers;
    setCheckoutOrder({
      serviceType: "TRAIN",
      title: `${trn.trainNo} ${trn.name} (${cls.code})`,
      subtitle: `${trn.fromCode} → ${trn.toCode} • ${date} • ${quota} Quota • ${passengers} Passenger(s)`,
      imageUrl: "/images/hero-desert.jpg",
      pickupLocation: `${trn.from} Junction (${trn.fromCode})`,
      dropLocation: `${trn.to} (${trn.toCode})`,
      pickupDate: date,
      pickupTime: trn.departure,
      passengers,
      subtotalAmount: subtotal,
      gstRate: 5,
      lineItems: [{ label: `${passengers} × ${cls.label} [${cls.code}] ${quota === "Tatkal (Demo)" ? "(incl. Tatkal)" : ""}`, amount: subtotal }],
      note: `${cls.status === "AVAILABLE" ? `Confirmed availability (${cls.count} seats)` : `${cls.status} ${cls.count}`} • Demo rail listing.`,
      metadata: { trainNo: trn.trainNo, trainName: trn.name, classCode: cls.code, quota, passengers },
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-2xl border border-ivory-border bg-ivory/70 p-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="label-royal flex items-center gap-1"><TrainFront className="h-3 w-3" /> Route (From JP)</label>
          <select value={dest} onChange={(e) => setDest(e.target.value)} className="input-royal bg-white py-2 text-xs">
            <option value="ALL">All Routes ({DEMO_TRAINS.length} trains)</option>
            {TRAIN_DESTINATIONS.map((d) => (
              <option key={d} value={d}>Jaipur → {d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-royal flex items-center gap-1"><Calendar className="h-3 w-3" /> Journey Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-royal bg-white py-2 text-xs" />
        </div>
        <div>
          <label className="label-royal">Quota</label>
          <select value={quota} onChange={(e) => setQuota(e.target.value)} className="input-royal bg-white py-2 text-xs">
            <option>General</option>
            <option>Tatkal (Demo)</option>
            <option>Ladies</option>
            <option>Senior Citizen</option>
          </select>
        </div>
        <div>
          <label className="label-royal flex items-center gap-1"><Users className="h-3 w-3" /> Passengers</label>
          <select value={passengers} onChange={(e) => setPassengers(Number(e.target.value))} className="input-royal bg-white py-2 text-xs">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>{n} Passenger{n > 1 ? "s" : ""}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-bold text-navy-900">
          Showing {visible.length} of {DEMO_TRAINS.length} Trains (Click any Class Box to Book & Pay)
        </p>
        {!fullPage && (
          <Link href="/trains" className="inline-flex items-center gap-1 font-bold text-navy-900 hover:text-gold-700">
            View All {DEMO_TRAINS.length} Trains <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <div className={`space-y-3 ${fullPage ? "" : "max-h-[520px] overflow-y-auto pr-1"}`}>
        {visible.map((trn) => (
          <article key={trn.id} className="overflow-hidden rounded-2xl border border-ivory-border bg-white p-4 shadow-sm transition hover:border-gold-400">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-navy-900 px-2 py-0.5 font-mono text-[11px] font-bold text-gold-200">{trn.trainNo}</span>
                  <h4 className="font-display text-lg font-bold text-navy-950">{trn.name}</h4>
                  {trn.badge && <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-bold text-gold-800">{trn.badge}</span>}
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-navy-600">
                  <span className="font-semibold text-navy-800">{trn.type}</span>
                  <span>Runs: {trn.days}</span>
                  <span className="inline-flex items-center gap-0.5 text-emerald-700 font-bold"><Star className="h-3 w-3 fill-current" /> {trn.rating}</span>
                  {trn.pantry && <span className="inline-flex items-center gap-0.5 text-amber-800"><UtensilsCrossed className="h-3 w-3" /> Pantry</span>}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div>
                  <p className="text-lg font-bold text-navy-950">{trn.departure}</p>
                  <p className="text-[10px] font-semibold text-navy-500">{trn.fromCode}</p>
                </div>
                <div className="text-center">
                  <p className="flex items-center gap-1 text-[10px] font-semibold text-navy-500"><Clock className="h-3 w-3" /> {trn.duration}</p>
                  <div className="my-1 h-0.5 w-20 bg-gradient-to-r from-navy-200 via-gold-500 to-navy-200" />
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-navy-950">{trn.arrival}</p>
                  <p className="text-[10px] font-semibold text-navy-500">{trn.toCode}</p>
                </div>
              </div>
            </div>

            {/* IRCTC-Style Clickable Class Fare Boxes */}
            <div className="mt-3 flex flex-wrap gap-2 border-t border-ivory-border pt-3">
              {trn.classes.map((cls) => {
                const unit = cls.fare + (quota === "Tatkal (Demo)" ? 200 : 0);
                const total = unit * passengers;
                const statusColor =
                  cls.status === "AVAILABLE"
                    ? "border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100"
                    : cls.status === "RAC"
                    ? "border-amber-300 bg-amber-50/70 hover:bg-amber-100"
                    : "border-rose-300 bg-rose-50/70 hover:bg-rose-100";
                const textStatus =
                  cls.status === "AVAILABLE" ? "text-emerald-700" : cls.status === "RAC" ? "text-amber-800" : "text-rose-700";

                return (
                  <button
                    key={cls.code}
                    type="button"
                    onClick={() => bookTrain(trn, cls)}
                    className={`min-w-[128px] rounded-xl border px-3 py-2 text-left transition ${statusColor}`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-navy-950">
                      <span>{cls.code}</span>
                      <span>{formatINR(total)}</span>
                    </div>
                    <p className={`mt-0.5 text-[10px] font-bold ${textStatus}`}>
                      {cls.status} {cls.count} • Book →
                    </p>
                  </button>
                );
              })}
            </div>
          </article>
        ))}
      </div>

      <p className="flex items-center justify-between text-[11px] text-navy-500">
        <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-gold-600" /> Demo IRCTC-style schedule • Authorized API adapter ready</span>
        {!fullPage && (
          <Link href="/trains" className="btn-navy py-2 text-xs">Explore All Trains <ArrowRight className="h-3.5 w-3.5" /></Link>
        )}
      </p>

      <CheckoutModal order={checkoutOrder} onClose={() => setCheckoutOrder(null)} />
    </div>
  );
}

const FALLBACK_TOUR_PRICES: Record<string, { price: number; img: string; cat: string }> = {
  "khatu-shyam-salasar-balaji-yatra": { price: 3499, img: "/images/dest-dharmik.jpg", cat: "DHARMIK_YATRA" },
  "royal-jaipur-ajmer-pushkar": { price: 5999, img: "/images/hero-amber.jpg", cat: "RAJASTHAN" },
  "udaipur-mount-abu-heritage": { price: 9999, img: "/images/dest-udaipur.jpg", cat: "RAJASTHAN" },
  "jodhpur-jaisalmer-golden-desert": { price: 14999, img: "/images/dest-jaisalmer.jpg", cat: "RAJASTHAN" },
  "golden-triangle-delhi-agra-jaipur": { price: 16500, img: "/images/dest-india-tour.jpg", cat: "ALL_INDIA" },
  "char-dham-yatra-custom": { price: 28000, img: "/images/dest-dharmik.jpg", cat: "DHARMIK_YATRA" },
};

export function InlineTourBrowser({ packages }: { packages: PackageOption[] }) {
  const [catFilter, setCatFilter] = useState("ALL");
  const [travellers, setTravellers] = useState(2);
  const [travelDate, setTravelDate] = useState(() => futureDate(7));
  const [checkoutOrder, setCheckoutOrder] = useState<CheckoutOrder | null>(null);

  const enriched = useMemo(() => {
    return packages
      .map((p) => {
        const fb = FALLBACK_TOUR_PRICES[p.slug];
        return {
          ...p,
          category: p.category || fb?.cat || "RAJASTHAN",
          priceFrom: p.priceFrom ?? fb?.price ?? 5999,
          imageUrl: p.imageUrl || fb?.img || "/images/hero-jaipur.jpg",
          destinations: p.destinations || "Jaipur • Rajasthan",
        };
      })
      .filter((p) => catFilter === "ALL" || p.category === catFilter);
  }, [packages, catFilter]);

  function bookTour(p: (typeof enriched)[number]) {
    const subtotal = p.priceFrom * Math.max(1, Math.ceil(travellers / 2)); // Demo per-couple package basis
    setCheckoutOrder({
      serviceType: "TOUR",
      packageId: p.id,
      title: p.titleEn,
      subtitle: `${p.durationDays}D / ${p.durationNights}N • ${travellers} Traveller(s) • Starting ${travelDate}`,
      imageUrl: p.imageUrl,
      pickupLocation: "Jaipur",
      dropLocation: p.destinations,
      pickupDate: travelDate,
      passengers: travellers,
      subtotalAmount: subtotal,
      gstRate: 5,
      lineItems: [{ label: `${p.titleEn} (${travellers} pax indicative basis)`, amount: subtotal }],
      note: "Private AC vehicle, sightseeing & 24×7 support. Toll, parking & monument fees extra.",
      metadata: { packageSlug: p.slug, travellers, days: p.durationDays },
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ivory-border bg-ivory/70 p-3.5">
        <div className="flex flex-wrap gap-1.5 text-xs font-bold">
          {[
            ["ALL", "All Packages"],
            ["DHARMIK_YATRA", "Dharmik Yatra"],
            ["RAJASTHAN", "Rajasthan"],
            ["ALL_INDIA", "All India"],
          ].map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setCatFilter(k)}
              className={`rounded-full px-3 py-1.5 transition ${catFilter === k ? "bg-navy-900 text-gold-200" : "bg-white text-navy-700 border border-ivory-border"}`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <input type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className="input-royal w-auto bg-white py-1.5 text-xs" />
          <select value={travellers} onChange={(e) => setTravellers(Number(e.target.value))} className="input-royal w-auto bg-white py-1.5 text-xs">
            {[1, 2, 4, 6, 8, 12].map((n) => (
              <option key={n} value={n}>{n} Traveller{n > 1 ? "s" : ""}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {enriched.map((p) => {
          const calcPrice = p.priceFrom * Math.max(1, Math.ceil(travellers / 2));
          return (
            <article key={p.id} className="group flex flex-col overflow-hidden rounded-2xl border border-ivory-border bg-white shadow-sm transition hover:border-gold-400 hover:shadow-royal">
              <div className="relative h-36 overflow-hidden bg-navy-900">
                <img src={p.imageUrl} alt={p.titleEn} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-navy-950/85 px-2.5 py-0.5 text-[10px] font-bold text-gold-300">
                  {p.durationDays}D / {p.durationNights}N
                </span>
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <h4 className="line-clamp-2 font-display text-base font-bold text-navy-950">{p.titleEn}</h4>
                <p className="mt-1 line-clamp-1 flex items-center gap-1 text-[11px] text-navy-600">
                  <Compass className="h-3 w-3 shrink-0 text-gold-600" /> {p.destinations}
                </p>
                <div className="mt-auto flex items-end justify-between border-t border-ivory-border pt-3 mt-3">
                  <div>
                    <p className="text-[10px] text-navy-500">Est. for {travellers} pax</p>
                    <p className="font-display text-lg font-bold text-navy-950">{formatINR(calcPrice)}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Link href={`/packages/${p.slug}`} className="rounded-full border border-navy-200 px-2.5 py-1.5 text-[11px] font-bold text-navy-800 hover:bg-ivory-warm">
                      Itinerary
                    </Link>
                    <button type="button" onClick={() => bookTour(p)} className="btn-gold px-3 py-1.5 text-[11px]">
                      Book
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Link href="/packages" className="btn-navy py-2 text-xs">View All Packages & Custom Trip Builder <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>

      <CheckoutModal order={checkoutOrder} onClose={() => setCheckoutOrder(null)} />
    </div>
  );
}

export function InlineCabBrowser({ vehicleCategories }: { vehicleCategories: VehicleCategoryOption[] }) {
  const [tripType, setTripType] = useState<"ONE_WAY" | "ROUND_TRIP" | "AIRPORT" | "LOCAL" | "ALL_INDIA">("ONE_WAY");
  const [from, setFrom] = useState("Jaipur");
  const [to, setTo] = useState("Khatu Shyam Ji");
  const [date, setDate] = useState(() => futureDate(1));
  const [days, setDays] = useState(1);
  const [distanceKm, setDistanceKm] = useState(90);
  const [checkoutOrder, setCheckoutOrder] = useState<CheckoutOrder | null>(null);

  function calcFare(cat: VehicleCategoryOption) {
    const rate = cat.ratePerKm ?? 11;
    const minKm = 250;
    if (tripType === "AIRPORT") return cat.airportBaseFare ?? 699;
    if (tripType === "LOCAL") return cat.localPackage8h80km ?? 1999;
    const billKm = tripType === "ONE_WAY" ? Math.max(distanceKm, minKm) : Math.max(distanceKm * 2, minKm * days);
    return billKm * rate + (tripType === "ONE_WAY" ? 0 : days * 300);
  }

  function bookCab(cat: VehicleCategoryOption) {
    const subtotal = calcFare(cat);
    const label =
      tripType === "AIRPORT"
        ? "Jaipur Airport Transfer"
        : tripType === "LOCAL"
        ? "Local 8hr / 80km Sightseeing"
        : `${tripType.replace("_", " ")} (${distanceKm} km)`;
    setCheckoutOrder({
      serviceType: "CAB",
      cabTripType: tripType,
      vehicleCategoryId: cat.id,
      title: `${cat.nameEn} — ${label}`,
      subtitle: `${from} → ${tripType === "LOCAL" ? "Jaipur Sightseeing" : to} • ${date} • ${cat.seatingLabel}`,
      imageUrl: cat.imageUrl || "/images/vehicle-sedan.jpg",
      pickupLocation: from,
      dropLocation: tripType === "LOCAL" ? "Jaipur Local Sightseeing" : to,
      pickupDate: date,
      passengers: cat.slug.includes("bus") ? 25 : cat.slug.includes("tempo") ? 12 : cat.slug === "suv" ? 6 : 4,
      subtotalAmount: subtotal,
      gstRate: 5,
      lineItems: [{ label: `${cat.nameEn} (${label})`, amount: subtotal }],
      note: "Toll tax, parking charges & interstate permits are extra at actuals.",
      metadata: { tripType, distanceKm, days, category: cat.nameEn },
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 text-xs font-bold">
        {(
          [
            ["ONE_WAY", "One-Way"],
            ["ROUND_TRIP", "Round Trip"],
            ["AIRPORT", "Jaipur Airport"],
            ["LOCAL", "Local 8h/80km"],
            ["ALL_INDIA", "All India"],
          ] as const
        ).map(([val, lbl]) => (
          <button
            key={val}
            type="button"
            onClick={() => setTripType(val)}
            className={`rounded-full px-3.5 py-1.5 transition ${tripType === val ? "bg-navy-900 text-gold-200" : "bg-ivory-warm text-navy-700 hover:bg-gold-100"}`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="grid gap-3 rounded-2xl border border-ivory-border bg-ivory/70 p-3.5 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="label-royal flex items-center gap-1"><MapPin className="h-3 w-3" /> Pickup</label>
          <input value={from} onChange={(e) => setFrom(e.target.value)} className="input-royal bg-white py-2 text-xs" />
        </div>
        {tripType !== "LOCAL" && (
          <div>
            <label className="label-royal flex items-center gap-1"><MapPin className="h-3 w-3" /> Drop / To</label>
            <input value={tripType === "AIRPORT" ? "Jaipur Airport (JAI)" : to} onChange={(e) => setTo(e.target.value)} className="input-royal bg-white py-2 text-xs" />
          </div>
        )}
        <div>
          <label className="label-royal flex items-center gap-1"><Calendar className="h-3 w-3" /> Pickup Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-royal bg-white py-2 text-xs" />
        </div>
        {tripType !== "AIRPORT" && tripType !== "LOCAL" && (
          <div>
            <label className="label-royal">Approx. km (1-Way)</label>
            <input type="number" min={10} max={5000} value={distanceKm} onChange={(e) => setDistanceKm(Number(e.target.value) || 50)} className="input-royal bg-white py-2 text-xs" />
          </div>
        )}
        {(tripType === "ROUND_TRIP" || tripType === "ALL_INDIA") && (
          <div>
            <label className="label-royal">Days</label>
            <input type="number" min={1} max={30} value={days} onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))} className="input-royal bg-white py-2 text-xs" />
          </div>
        )}
      </div>

      {/* Live Vehicle Cards with Auto-Calculated Fares */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {vehicleCategories.map((cat) => {
          const est = calcFare(cat);
          return (
            <article key={cat.id} className="flex flex-col overflow-hidden rounded-2xl border border-ivory-border bg-white shadow-sm transition hover:border-gold-400 hover:shadow-royal">
              <div className="relative h-32 overflow-hidden bg-navy-900">
                <img src={cat.imageUrl || "/images/vehicle-sedan.jpg"} alt={cat.nameEn} className="h-full w-full object-cover" />
                <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-navy-950/85 px-2.5 py-0.5 text-[10px] font-bold text-gold-300">
                  <Snowflake className="h-2.5 w-2.5" /> AC • {cat.seatingLabel}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <h4 className="font-display text-base font-bold text-navy-950">{cat.nameEn}</h4>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-navy-600">
                  <span className="flex items-center gap-1"><Car className="h-3 w-3 text-gold-600" /> {cat.ratePerKm ? `${formatINR(cat.ratePerKm)}/km` : "Quote"}</span>
                  <span className="flex items-center gap-1"><Briefcase className="h-3 w-3 text-gold-600" /> Clean & Sanitized</span>
                </div>
                <p className="mt-1.5 flex items-center gap-1 text-[10px] text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" /> Verified chauffeur • Tolls/parking extra
                </p>

                <div className="mt-auto flex items-end justify-between border-t border-ivory-border pt-3 mt-3">
                  <div>
                    <p className="text-[10px] text-navy-500">Estimated Fare</p>
                    <p className="font-display text-xl font-bold text-navy-950">{formatINR(est)}</p>
                    <p className="text-[9px] text-navy-500">+ 5% GST</p>
                  </div>
                  <button type="button" onClick={() => bookCab(cat)} className="btn-gold px-3.5 py-2 text-xs">
                    Book & Pay
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-navy-500">
        <span>Toll tax, parking & state permits billed separately at actuals.</span>
        <Link href="/vehicles" className="btn-navy py-2 text-xs">Full Fleet Specs & Rate Cards <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>

      <CheckoutModal order={checkoutOrder} onClose={() => setCheckoutOrder(null)} />
    </div>
  );
}
