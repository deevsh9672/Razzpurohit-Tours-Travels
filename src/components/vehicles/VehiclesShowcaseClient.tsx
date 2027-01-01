"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  Briefcase,
  CheckCircle2,
  Snowflake,
  ShieldCheck,
  Info,
  X,
  IndianRupee,
  Fuel,
  CalendarCheck,
  MapPin,
} from "lucide-react";
import type { PublicVehicleCategory } from "@/lib/public-data";
import { formatINR } from "@/lib/utils";
import { CheckoutModal, type CheckoutOrder } from "@/components/booking/CheckoutModal";

export interface FleetUnit {
  id: string;
  registrationNo: string;
  model: string;
  brand: string | null;
  year: number | null;
  color: string | null;
  fuelType: string | null;
  seatingCapacity: number;
  categoryId: string;
  status: string;
}

export function VehiclesShowcaseClient({
  categories,
  fleetUnits,
}: {
  categories: PublicVehicleCategory[];
  fleetUnits: FleetUnit[];
}) {
  const [specCat, setSpecCat] = useState<PublicVehicleCategory | null>(null);
  const [tripType, setTripType] = useState<"AIRPORT" | "LOCAL" | "ROUND_TRIP">("ROUND_TRIP");
  const [days, setDays] = useState(2);
  const [km, setKm] = useState(250);
  const [checkoutOrder, setCheckoutOrder] = useState<CheckoutOrder | null>(null);

  function openCabCheckout(cat: PublicVehicleCategory) {
    const rate = cat.ratePerKm ?? 12;
    const minKm = cat.minKmPerDay ?? 250;
    const driverAllow = (cat.driverAllowancePerDay ?? 300) * days;

    let subtotal = 0;
    let items: Array<{ label: string; amount: number }> = [];
    let label = "";

    if (tripType === "AIRPORT") {
      subtotal = cat.airportBaseFare ?? 699;
      label = "Jaipur Airport Pickup / Drop";
      items = [{ label: `${cat.nameEn} Airport Transfer`, amount: subtotal }];
    } else if (tripType === "LOCAL") {
      subtotal = cat.localPackage8h80km ?? 1999;
      label = "Local 8hr / 80km Sightseeing";
      items = [{ label: `${cat.nameEn} Local Package (8hr/80km)`, amount: subtotal }];
    } else {
      const billableKm = Math.max(km * 2, minKm * days);
      const base = billableKm * rate;
      subtotal = base + driverAllow;
      label = `Outstation Round Trip (${days} Day${days > 1 ? "s" : ""})`;
      items = [
        { label: `Distance Charge (${billableKm} km × ${formatINR(rate)}/km)`, amount: base },
        { label: `Driver Allowance (${days} day × ${formatINR(cat.driverAllowancePerDay ?? 300)})`, amount: driverAllow },
      ];
    }

    const d = new Date();
    d.setDate(d.getDate() + 2);
    const pickupDate = d.toISOString().slice(0, 10);

    setCheckoutOrder({
      serviceType: "CAB",
      cabTripType: tripType,
      vehicleCategoryId: cat.id,
      title: `${cat.nameEn} — ${label}`,
      subtitle: `${cat.seatingLabel} • ${cat.luggageLabel} • Chauffeur-driven AC`,
      imageUrl: cat.imageUrl || "/images/vehicle-sedan.jpg",
      pickupLocation: "Jaipur, Rajasthan",
      dropLocation: tripType === "AIRPORT" ? "Jaipur International Airport (JAI)" : tripType === "LOCAL" ? "Jaipur Local Sightseeing" : "Outstation Destination",
      pickupDate,
      passengers: cat.slug.includes("bus") ? 25 : cat.slug.includes("tempo") ? 12 : cat.slug === "suv" ? 6 : 4,
      subtotalAmount: subtotal,
      gstRate: 5,
      lineItems: items,
      note: "Toll tax, parking charges & interstate permits are extra at actuals.",
      metadata: { category: cat.nameEn, tripType, days },
    });
  }

  return (
    <div className="space-y-8">
      {categories.map((cat) => {
        const units = fleetUnits.filter((u) => u.categoryId === cat.id);
        return (
          <article key={cat.id} className="card-royal overflow-hidden transition hover:shadow-royal">
            <div className="grid gap-0 lg:grid-cols-12">
              <div className="relative h-64 bg-navy-900 lg:col-span-5 lg:h-auto">
                <img
                  src={cat.imageUrl || "/images/vehicle-sedan.jpg"}
                  alt={cat.nameEn}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-navy-950/85 px-3 py-1 text-xs font-semibold text-gold-300 backdrop-blur">
                  {cat.seatingLabel}
                </span>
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
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" /> GPS • First-Aid • Sanitized
                  </span>
                </div>

                {/* Live Fleet Units inside this Category */}
                {units.length > 0 && (
                  <div className="mt-4 rounded-xl border border-ivory-border bg-ivory-warm/70 p-3">
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-navy-600">
                      Available Registered Fleet ({units.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {units.map((u) => (
                        <span key={u.id} className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-border bg-white px-2.5 py-1 text-xs font-semibold text-navy-900">
                          <span className="font-mono text-[11px] text-gold-700">{u.registrationNo}</span>
                          <span>
                            {u.brand && !u.model.toLowerCase().includes(u.brand.toLowerCase()) ? `${u.brand} ` : ""}
                            {u.model}
                          </span>
                          {u.fuelType && (
                            <span className="flex items-center gap-0.5 text-[10px] text-navy-500">
                              <Fuel className="h-3 w-3" /> {u.fuelType}
                            </span>
                          )}
                          <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${u.status === "AVAILABLE" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                            {u.status}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {cat.features.length > 0 && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {cat.features.map((f) => (
                      <div key={f} className="flex items-center gap-2 text-xs text-navy-700">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Rate Strip */}
                <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl border border-ivory-border bg-ivory p-3 text-xs sm:grid-cols-4">
                  <div>
                    <p className="text-[10px] text-navy-500">Outstation/km</p>
                    <p className="font-bold text-navy-950">{cat.ratePerKm ? `${formatINR(cat.ratePerKm)}/km` : "Get Quote"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-navy-500">Airport Transfer</p>
                    <p className="font-bold text-navy-950">{cat.airportBaseFare ? formatINR(cat.airportBaseFare) : "Get Quote"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-navy-500">Local 8hr/80km</p>
                    <p className="font-bold text-navy-950">{cat.localPackage8h80km ? formatINR(cat.localPackage8h80km) : "Get Quote"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-navy-500">Driver Allowance</p>
                    <p className="font-bold text-navy-950">{cat.driverAllowancePerDay ? `${formatINR(cat.driverAllowancePerDay)}/day` : "—"}</p>
                  </div>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                  <button
                    type="button"
                    onClick={() => setSpecCat(cat)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-navy-300 px-4 py-2.5 text-xs font-bold text-navy-800 hover:bg-ivory-warm"
                  >
                    <Info className="h-4 w-4 text-gold-600" /> Full Details & Fare Rules
                  </button>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/cabs?vehicle=${encodeURIComponent(cat.slug)}`} className="btn-navy py-2.5 text-xs">
                      Custom Route Quote
                    </Link>
                    <button type="button" onClick={() => openCabCheckout(cat)} className="btn-gold py-2.5 text-xs">
                      Book & Pay Online
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </article>
        );
      })}

      {/* Full Vehicle Specs & Fare Rules Modal */}
      {specCat && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${specCat.nameEn} details and fare rules`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-gold-400/40 bg-white shadow-2xl">
            <div className="relative h-56 bg-navy-900">
              <img src={specCat.imageUrl || "/images/vehicle-sedan.jpg"} alt={specCat.nameEn} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setSpecCat(null)}
                className="absolute right-4 top-4 rounded-full bg-navy-950/80 p-2 text-white hover:bg-navy-900"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 to-transparent p-5 text-white">
                <h3 className="font-display text-2xl font-bold">{specCat.nameEn}</h3>
                <p className="text-xs text-gold-300">{specCat.seatingLabel} • {specCat.luggageLabel}</p>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <p className="text-sm text-navy-700">{specCat.descriptionEn}</p>

              {/* Rate Card Table */}
              <div className="rounded-2xl border border-ivory-border bg-ivory p-4">
                <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900">
                  <IndianRupee className="h-3.5 w-3.5 text-gold-600" /> Complete Rate Card & Policy (Demo Rates)
                </h4>
                <div className="grid gap-2 text-sm sm:grid-cols-2">
                  <div className="flex justify-between border-b border-ivory-border pb-1.5"><span className="text-navy-600">Outstation Rate</span><strong>{specCat.ratePerKm ? `${formatINR(specCat.ratePerKm)}/km` : "Get Quote"}</strong></div>
                  <div className="flex justify-between border-b border-ivory-border pb-1.5"><span className="text-navy-600">Min km / Day</span><strong>{specCat.minKmPerDay ?? 250} km</strong></div>
                  <div className="flex justify-between border-b border-ivory-border pb-1.5"><span className="text-navy-600">Driver Allowance</span><strong>{specCat.driverAllowancePerDay ? `${formatINR(specCat.driverAllowancePerDay)}/day` : "—"}</strong></div>
                  <div className="flex justify-between border-b border-ivory-border pb-1.5"><span className="text-navy-600">Night Charge (10pm–6am)</span><strong>{specCat.nightCharge ? formatINR(specCat.nightCharge) : "—"}</strong></div>
                  <div className="flex justify-between border-b border-ivory-border pb-1.5"><span className="text-navy-600">Jaipur Airport Transfer</span><strong>{specCat.airportBaseFare ? formatINR(specCat.airportBaseFare) : "Get Quote"}</strong></div>
                  <div className="flex justify-between border-b border-ivory-border pb-1.5"><span className="text-navy-600">Local 8hr / 80km</span><strong>{specCat.localPackage8h80km ? formatINR(specCat.localPackage8h80km) : "Get Quote"}</strong></div>
                </div>
                <p className="mt-3 text-[11px] text-amber-800">
                  <strong>Extra at actuals:</strong> Toll tax, parking charges & interstate border permits are billed strictly against receipts.
                </p>
              </div>

              {/* Quick Instant Trip Selector */}
              <div className="space-y-3 rounded-2xl border border-gold-300/60 bg-gold-50/70 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900">
                  <CalendarCheck className="h-3.5 w-3.5 text-gold-600" /> Quick Estimate & Direct Checkout
                </p>
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  {(["AIRPORT", "LOCAL", "ROUND_TRIP"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTripType(t)}
                      className={`rounded-full px-3 py-1.5 ${tripType === t ? "bg-navy-900 text-gold-200" : "bg-white text-navy-700 border border-ivory-border"}`}
                    >
                      {t === "AIRPORT" ? "Airport Pickup/Drop" : t === "LOCAL" ? "Local 8h/80km" : "Outstation Round Trip"}
                    </button>
                  ))}
                </div>
                {tripType === "ROUND_TRIP" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-royal flex items-center gap-1"><MapPin className="h-3 w-3" /> One-Way km</label>
                      <input type="number" min={20} max={3000} value={km} onChange={(e) => setKm(Number(e.target.value) || 100)} className="input-royal bg-white" />
                    </div>
                    <div>
                      <label className="label-royal">Days</label>
                      <input type="number" min={1} max={30} value={days} onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))} className="input-royal bg-white" />
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => { const chosen = specCat; setSpecCat(null); openCabCheckout(chosen); }}
                  className="btn-gold w-full py-3 text-sm"
                >
                  Proceed to UPI / Online Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <CheckoutModal order={checkoutOrder} onClose={() => setCheckoutOrder(null)} />
    </div>
  );
}
