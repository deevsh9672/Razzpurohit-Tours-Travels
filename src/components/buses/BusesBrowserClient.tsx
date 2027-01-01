"use client";

import React, { useMemo, useState } from "react";
import {
  Bus,
  Clock,
  MapPin,
  Star,
  Wifi,
  Zap,
  ShieldCheck,
  Navigation,
  Search,
  Sparkles,
  CheckCircle2,
  Armchair,
} from "lucide-react";
import { BUS_DESTINATIONS, DEMO_BUSES, type DemoBusService } from "@/lib/demo-catalog";
import { formatINR } from "@/lib/utils";
import { CheckoutModal, type CheckoutOrder } from "@/components/booking/CheckoutModal";

function getDefaultDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

const BUS_TYPES = ["ALL", "Volvo Multi-Axle", "BharatBenz AC", "AC Sleeper", "AC Seater/Sleeper", "AC Seater", "Mini Coach"];

const LOWER_SEATS = ["L1", "L2", "L3", "L4", "L5", "L6", "L7", "L8", "L9", "L10", "L11", "L12"];
const UPPER_SEATS = ["U1", "U2", "U3", "U4", "U5", "U6", "U7", "U8", "U9", "U10", "U11", "U12"];

function getBookedSeats(busId: string): Set<string> {
  const n = parseInt(busId.replace(/\D/g, ""), 10) || 1;
  const booked = new Set<string>();
  const all = [...LOWER_SEATS, ...UPPER_SEATS];
  for (let i = 0; i < all.length; i++) {
    if ((i + n * 3) % 5 === 0) booked.add(all[i]);
  }
  return booked;
}

export function BusesBrowserClient() {
  const [destination, setDestination] = useState("ALL");
  const [busType, setBusType] = useState("ALL");
  const [travelDate, setTravelDate] = useState(() => getDefaultDate(2));
  const [searchQ, setSearchQ] = useState("");
  const [sortBy, setSortBy] = useState<"price_asc" | "dep" | "rating">("price_asc");
  const [activeBusId, setActiveBusId] = useState<string>("");
  const [selectedSeats, setSelectedSeats] = useState<Record<string, string[]>>({});
  const [boardingPoint, setBoardingPoint] = useState<Record<string, string>>({});
  const [droppingPoint, setDroppingPoint] = useState<Record<string, string>>({});
  const [checkoutOrder, setCheckoutOrder] = useState<CheckoutOrder | null>(null);

  const filteredBuses = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    const list = DEMO_BUSES.filter((b) => {
      if (destination !== "ALL" && b.to !== destination) return false;
      if (busType !== "ALL" && b.busType !== busType) return false;
      if (q && !`${b.operator} ${b.busName} ${b.to} ${b.busType} ${b.amenities.join(" ")}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sortBy === "price_asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "rating") return [...list].sort((a, b) => b.rating - a.rating);
    return [...list].sort((a, b) => a.departure.localeCompare(b.departure));
  }, [destination, busType, searchQ, sortBy]);

  function toggleSeat(busId: string, seat: string, booked: Set<string>) {
    if (booked.has(seat)) return;
    setSelectedSeats((prev) => {
      const current = prev[busId] || [];
      if (current.includes(seat)) {
        return { ...prev, [busId]: current.filter((s) => s !== seat) };
      }
      if (current.length >= 6) return prev;
      return { ...prev, [busId]: [...current, seat] };
    });
  }

  function proceedBusCheckout(bus: DemoBusService) {
    const seats = selectedSeats[bus.id] || ["L2"];
    const board = boardingPoint[bus.id] || bus.boardingPoints[0];
    const drop = droppingPoint[bus.id] || bus.droppingPoints[0];
    const subtotal = bus.price * seats.length;

    setCheckoutOrder({
      serviceType: "BUS",
      title: `${bus.operator} — ${bus.busName}`,
      subtitle: `${bus.from} → ${bus.to} • ${travelDate} • Dep ${bus.departure} • Seat(s): ${seats.join(", ")}`,
      imageUrl: "/images/vehicle-luxury-bus.jpg",
      pickupLocation: `${board} (${bus.from})`,
      dropLocation: `${drop} (${bus.to})`,
      pickupDate: travelDate,
      pickupTime: bus.departure,
      passengers: seats.length,
      subtotalAmount: subtotal,
      gstRate: 5,
      lineItems: [{ label: `${seats.length} Seat(s) [${seats.join(", ")}] × ${formatINR(bus.price)}`, amount: subtotal }],
      note: `${bus.cancellationNote}`,
      metadata: { operator: bus.operator, busName: bus.busName, busType: bus.busType, seats, boardingPoint: board, droppingPoint: drop },
    });
  }

  return (
    <div className="space-y-8">
      {/* Bus Search Filter Bar */}
      <div className="card-royal relative z-10 -mt-12 p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-navy-900">
            <Sparkles className="h-3.5 w-3.5 text-gold-600" /> {DEMO_BUSES.length} Named Tourist & Intercity Buses • Live Seat Selection (Demo)
          </span>
          <span className="text-xs font-semibold text-emerald-700">AC Sleeper • Volvo Multi-Axle • Mini Coach • Amenities Shown</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <label className="label-royal">Destination (From Jaipur)</label>
            <select value={destination} onChange={(e) => setDestination(e.target.value)} className="input-royal">
              <option value="ALL">All Routes ({DEMO_BUSES.length} buses)</option>
              {BUS_DESTINATIONS.map((d) => (
                <option key={d} value={d}>
                  Jaipur → {d} ({DEMO_BUSES.filter((b) => b.to === d).length})
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="label-royal">Travel Date</label>
            <input type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} className="input-royal" />
          </div>
          <div className="lg:col-span-4">
            <label className="label-royal flex items-center gap-1"><Search className="h-3 w-3" /> Search Operator / Bus Name</label>
            <input value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="Volvo, Razzpurohit, Shreenath, Khatu..." className="input-royal" />
          </div>
          <div className="lg:col-span-3">
            <label className="label-royal">Sort Buses</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="input-royal">
              <option value="price_asc">Price: Low to High</option>
              <option value="dep">Earliest Departure</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Bus Type Chips */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-ivory-border pt-3">
          {BUS_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setBusType(t)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                busType === t ? "bg-navy-900 text-gold-200" : "bg-ivory-warm text-navy-700 hover:bg-gold-100"
              }`}
            >
              {t === "ALL" ? `All Types (${DEMO_BUSES.length})` : t}
            </button>
          ))}
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-bold text-navy-950">
          Showing {filteredBuses.length} Bus{filteredBuses.length === 1 ? "" : "es"}
          {destination !== "ALL" ? ` • Jaipur → ${destination}` : ""}
        </h2>
        <p className="text-xs text-navy-500">Click &ldquo;Select Seats&rdquo; on any bus to pick exact seats & proceed to UPI checkout</p>
      </div>

      {/* Bus List */}
      <div className="space-y-4">
        {filteredBuses.map((bus) => {
          const isOpen = activeBusId === bus.id;
          const booked = getBookedSeats(bus.id);
          const picked = selectedSeats[bus.id] || [];
          const board = boardingPoint[bus.id] || bus.boardingPoints[0];
          const drop = droppingPoint[bus.id] || bus.droppingPoints[0];

          return (
            <article key={bus.id} className="card-royal overflow-hidden transition hover:border-gold-400">
              <div className="grid gap-4 p-5 lg:grid-cols-12 lg:items-center">
                {/* Operator Info */}
                <div className="lg:col-span-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-2.5 py-0.5 text-[10px] font-bold text-gold-200">
                      <Bus className="h-3 w-3" /> {bus.busType}
                    </span>
                    {bus.badge && (
                      <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-bold text-gold-800">{bus.badge}</span>
                    )}
                    {bus.womenFriendly && (
                      <span className="rounded-full bg-pink-50 px-2 py-0.5 text-[10px] font-bold text-pink-700">Ladies Seat</span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-xl font-bold text-navy-950">{bus.operator}</h3>
                  <p className="text-xs font-medium text-navy-600">{bus.busName}</p>
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 font-bold text-white">
                      <Star className="h-3 w-3 fill-current" /> {bus.rating.toFixed(1)}
                    </span>
                    <span className="text-navy-500">({bus.reviewCount} demo reviews)</span>
                    {bus.liveTracking && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700">
                        <Navigation className="h-3 w-3" /> Live GPS
                      </span>
                    )}
                  </div>
                </div>

                {/* Timings */}
                <div className="flex items-center justify-between gap-3 lg:col-span-3">
                  <div>
                    <p className="text-xl font-bold text-navy-950">{bus.departure}</p>
                    <p className="text-xs text-navy-500">{bus.from}</p>
                  </div>
                  <div className="flex-1 text-center">
                    <p className="flex items-center justify-center gap-1 text-[11px] font-semibold text-navy-500">
                      <Clock className="h-3 w-3" /> {bus.duration}
                    </p>
                    <div className="my-1 h-0.5 w-full bg-gradient-to-r from-navy-200 via-gold-400 to-navy-200" />
                    <p className="text-[10px] text-emerald-700">AC Express</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-navy-950">{bus.arrival}</p>
                    <p className="text-xs text-navy-500">{bus.to}</p>
                  </div>
                </div>

                {/* Amenities Preview */}
                <div className="lg:col-span-3">
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-navy-500">Facilities Included</p>
                  <div className="flex flex-wrap gap-1">
                    {bus.amenities.map((a) => (
                      <span key={a} className="inline-flex items-center gap-1 rounded bg-ivory-warm px-2 py-0.5 text-[10px] font-semibold text-navy-700">
                        {a === "Free Wi-Fi" && <Wifi className="h-2.5 w-2.5 text-gold-600" />}
                        {a === "Charging Port" && <Zap className="h-2.5 w-2.5 text-gold-600" />}
                        {a}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[11px] text-navy-500">{bus.seatsLeft} seats left • {bus.cancellationNote.split("(")[0]}</p>
                </div>

                {/* Price & Action */}
                <div className="flex items-center justify-between gap-3 border-t border-ivory-border pt-3 lg:col-span-2 lg:flex-col lg:items-end lg:border-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <p className="text-[10px] uppercase text-navy-500">Starts at</p>
                    <p className="font-display text-2xl font-bold text-navy-950">{formatINR(bus.price)}</p>
                    <p className="text-[10px] text-navy-500">per seat + 5% GST</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveBusId(isOpen ? "" : bus.id)}
                    className={
                      isOpen
                        ? "inline-flex items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-navy-800"
                        : "btn-gold py-2 text-xs"
                    }
                  >
                    <Armchair className="h-3.5 w-3.5" /> {isOpen ? "Hide Seats" : "Select Seats"}
                  </button>
                </div>
              </div>

              {/* Interactive Seat Picker */}
              {isOpen && (
                <div className="border-t border-ivory-border bg-ivory-warm/60 p-5">
                  <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <p className="font-bold text-navy-950">Tap seats to select (max 6)</p>
                        <div className="flex gap-3 text-[11px]">
                          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded border border-navy-300 bg-white" /> Available</span>
                          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-gold-500" /> Selected</span>
                          <span className="flex items-center gap-1"><span className="h-3 w-3 rounded bg-navy-200" /> Booked</span>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-ivory-border bg-white p-4">
                        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-navy-600">Lower Deck</p>
                        <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
                          {LOWER_SEATS.map((s) => {
                            const isBooked = booked.has(s);
                            const isPicked = picked.includes(s);
                            return (
                              <button
                                key={s}
                                type="button"
                                disabled={isBooked}
                                onClick={() => toggleSeat(bus.id, s, booked)}
                                className={`rounded-lg border py-2 text-[11px] font-bold transition ${
                                  isBooked
                                    ? "cursor-not-allowed border-navy-100 bg-navy-100 text-navy-400"
                                    : isPicked
                                    ? "border-gold-600 bg-gold-500 text-navy-950 shadow"
                                    : "border-navy-200 bg-white text-navy-800 hover:border-gold-500"
                                }`}
                              >
                                {s}
                              </button>
                            );
                          })}
                        </div>

                        <p className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-wider text-navy-600">Upper Deck (Sleeper / Recliner)</p>
                        <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
                          {UPPER_SEATS.map((s) => {
                            const isBooked = booked.has(s);
                            const isPicked = picked.includes(s);
                            return (
                              <button
                                key={s}
                                type="button"
                                disabled={isBooked}
                                onClick={() => toggleSeat(bus.id, s, booked)}
                                className={`rounded-lg border py-2 text-[11px] font-bold transition ${
                                  isBooked
                                    ? "cursor-not-allowed border-navy-100 bg-navy-100 text-navy-400"
                                    : isPicked
                                    ? "border-gold-600 bg-gold-500 text-navy-950 shadow"
                                    : "border-navy-200 bg-white text-navy-800 hover:border-gold-500"
                                }`}
                              >
                                {s}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-ivory-border bg-white p-4 lg:col-span-5">
                      <div className="space-y-3">
                        <div>
                          <label className="label-royal flex items-center gap-1"><MapPin className="h-3 w-3" /> Boarding Point</label>
                          <select value={board} onChange={(e) => setBoardingPoint({ ...boardingPoint, [bus.id]: e.target.value })} className="input-royal">
                            {bus.boardingPoints.map((bp) => (
                              <option key={bp} value={bp}>{bp}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="label-royal flex items-center gap-1"><MapPin className="h-3 w-3" /> Dropping Point</label>
                          <select value={drop} onChange={(e) => setDroppingPoint({ ...droppingPoint, [bus.id]: e.target.value })} className="input-royal">
                            {bus.droppingPoints.map((dp) => (
                              <option key={dp} value={dp}>{dp}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2 border-t border-ivory-border pt-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-navy-600">Selected Seats</span>
                          <span className="font-mono font-bold text-navy-950">{picked.length ? picked.join(", ") : "Select seat"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-navy-600">Fare ({Math.max(1, picked.length)} × {formatINR(bus.price)})</span>
                          <span className="font-bold text-navy-950">{formatINR(bus.price * Math.max(1, picked.length))}</span>
                        </div>
                        <p className="flex items-center gap-1 text-[11px] text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Instant e-ticket + WhatsApp & PDF invoice
                        </p>
                        <button
                          type="button"
                          onClick={() => proceedBusCheckout(bus)}
                          className="btn-gold w-full py-3 text-xs"
                        >
                          Proceed to UPI / Online Checkout
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-navy-500">
        <ShieldCheck className="h-4 w-4 text-gold-600" /> Demo bus schedule & pricing shown for preview. Live operator APIs plug into <code>src/lib/providers/travel-adapter.ts</code>.
      </p>

      <CheckoutModal order={checkoutOrder} onClose={() => setCheckoutOrder(null)} />
    </div>
  );
}
