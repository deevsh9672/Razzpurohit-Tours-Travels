"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Star,
  MapPin,
  Calendar,
  BedDouble,
  Users,
  Clock,
  Navigation,
  Wifi,
  Zap,
  Armchair,
  ArrowRight,
  Bus,
  CheckCircle2,
  ShieldCheck,
  Building2,
} from "lucide-react";
import {
  DEMO_HOTELS,
  DEMO_BUSES,
  HOTEL_CITIES,
  BUS_DESTINATIONS,
  calculateNights,
  type DemoHotel,
  type DemoBusService,
} from "@/lib/demo-catalog";
import { formatINR } from "@/lib/utils";
import { CheckoutModal, type CheckoutOrder } from "@/components/booking/CheckoutModal";

function futureDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

const COMPACT_SEATS = ["L1", "L2", "L3", "L4", "L5", "L6", "U1", "U2", "U3", "U4", "U5", "U6"];

export function InlineHotelBrowser() {
  const [city, setCity] = useState("ALL");
  const [checkIn, setCheckIn] = useState(() => futureDate(3));
  const [checkOut, setCheckOut] = useState(() => futureDate(5));
  const [rooms, setRooms] = useState(1);
  const [guests, setGuests] = useState(2);
  const [checkoutOrder, setCheckoutOrder] = useState<CheckoutOrder | null>(null);

  const nights = calculateNights(checkIn, checkOut);

  const visibleHotels = useMemo(() => {
    const filtered = city === "ALL" ? DEMO_HOTELS : DEMO_HOTELS.filter((h) => h.city === city);
    return filtered.slice(0, 6);
  }, [city]);

  function bookHotel(h: DemoHotel) {
    const room = h.rooms[0];
    const subtotal = room.pricePerNight * nights * rooms;
    const gstRate = room.pricePerNight >= 7500 ? 18 : 12;
    setCheckoutOrder({
      serviceType: "HOTEL",
      title: h.name,
      subtitle: `${room.name} • ${rooms} Room(s), ${nights} Night(s), ${guests} Guest(s) • ${h.city}`,
      imageUrl: h.imageUrl,
      pickupLocation: `${h.name}, ${h.city}`,
      dropLocation: room.name,
      pickupDate: checkIn,
      returnDate: checkOut,
      passengers: guests,
      subtotalAmount: subtotal,
      gstRate,
      lineItems: [{ label: `${room.name} × ${rooms} Room × ${nights} Night`, amount: subtotal }],
      note: `Check-in ${h.checkIn} • Check-out ${h.checkOut} • Demo hotel list.`,
      metadata: { hotelName: h.name, city: h.city, roomType: room.name, rooms, nights, guests },
    });
  }

  return (
    <div className="space-y-4">
      {/* Compact Search Strip */}
      <div className="grid gap-3 rounded-2xl border border-ivory-border bg-ivory/70 p-3.5 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <label className="label-royal flex items-center gap-1"><Building2 className="h-3 w-3" /> City</label>
          <select value={city} onChange={(e) => setCity(e.target.value)} className="input-royal bg-white py-2 text-xs">
            <option value="ALL">All Cities ({DEMO_HOTELS.length} hotels)</option>
            {HOTEL_CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-3">
          <label className="label-royal flex items-center gap-1"><Calendar className="h-3 w-3" /> Check-In</label>
          <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="input-royal bg-white py-2 text-xs" />
        </div>
        <div className="lg:col-span-3">
          <label className="label-royal flex items-center gap-1"><Calendar className="h-3 w-3" /> Check-Out</label>
          <input type="date" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} className="input-royal bg-white py-2 text-xs" />
        </div>
        <div className="grid grid-cols-2 gap-2 lg:col-span-3">
          <div>
            <label className="label-royal flex items-center gap-1"><BedDouble className="h-3 w-3" /> Rooms</label>
            <select value={rooms} onChange={(e) => setRooms(Number(e.target.value))} className="input-royal bg-white py-2 text-xs">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n} Room{n > 1 ? "s" : ""}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-royal flex items-center gap-1"><Users className="h-3 w-3" /> Guests</label>
            <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="input-royal bg-white py-2 text-xs">
              {[1, 2, 3, 4, 6, 8, 12].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Live Count Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-bold text-navy-900">
          Showing {visibleHotels.length} of {city === "ALL" ? DEMO_HOTELS.length : visibleHotels.length} Hotels — Auto-calculated for{" "}
          <span className="text-gold-700">{rooms} Room{rooms > 1 ? "s" : ""} × {nights} Night{nights > 1 ? "s" : ""}</span>
        </p>
        <Link href="/hotels" className="inline-flex items-center gap-1 font-bold text-navy-900 hover:text-gold-700">
          View All {DEMO_HOTELS.length} Hotels & Room Types <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Curated Hotel Cards Grid */}
      <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {visibleHotels.map((h) => {
          const base = h.rooms[0];
          const stayTotal = base.pricePerNight * nights * rooms;
          return (
            <article key={h.id} className="group flex flex-col overflow-hidden rounded-2xl border border-ivory-border bg-white shadow-sm transition hover:border-gold-400 hover:shadow-royal">
              <div className="relative h-36 overflow-hidden bg-navy-900">
                <img src={h.imageUrl} alt={h.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                {h.badge && (
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-gold-500 px-2.5 py-0.5 text-[10px] font-bold text-navy-950 shadow">
                    {h.badge}
                  </span>
                )}
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
                  <Star className="h-2.5 w-2.5 fill-current" /> {h.rating.toFixed(1)}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <div className="flex items-center gap-1 text-gold-500">
                  {Array.from({ length: h.stars }).map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-current" />
                  ))}
                  <span className="ml-1 text-[10px] font-semibold text-navy-500">{h.category}</span>
                </div>
                <h4 className="mt-1 line-clamp-1 font-display text-base font-bold text-navy-950">{h.name}</h4>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-navy-600">
                  <MapPin className="h-3 w-3 text-gold-600" /> {h.area}, {h.city}
                </p>

                <div className="mt-2 flex flex-wrap gap-1">
                  {h.amenities.slice(0, 4).map((a) => (
                    <span key={a} className="rounded bg-ivory-warm px-1.5 py-0.5 text-[10px] font-medium text-navy-700">
                      {a}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex items-end justify-between border-t border-ivory-border pt-3 mt-3">
                  <div>
                    <p className="text-[10px] text-navy-500">{formatINR(base.pricePerNight)}/night</p>
                    <p className="font-display text-lg font-bold text-navy-950">{formatINR(stayTotal)}</p>
                    <p className="text-[9px] text-emerald-700">{rooms}R × {nights}N (+ GST)</p>
                  </div>
                  <button type="button" onClick={() => bookHotel(h)} className="btn-gold px-3.5 py-2 text-xs">
                    Book & Pay
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <p className="text-[11px] text-navy-500">Demo hotel list & room pricing • UPI QR / Card / Net Banking checkout included</p>
        <Link href="/hotels" className="btn-navy py-2 text-xs">
          Explore All {DEMO_HOTELS.length} Hotels & Rooms <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <CheckoutModal order={checkoutOrder} onClose={() => setCheckoutOrder(null)} />
    </div>
  );
}

export function InlineBusBrowser() {
  const [dest, setDest] = useState("ALL");
  const [date, setDate] = useState(() => futureDate(2));
  const [busType, setBusType] = useState("ALL");
  const [openBusId, setOpenBusId] = useState<string>("");
  const [pickedSeats, setPickedSeats] = useState<Record<string, string[]>>({});
  const [checkoutOrder, setCheckoutOrder] = useState<CheckoutOrder | null>(null);

  const visibleBuses = useMemo(() => {
    return DEMO_BUSES.filter((b) => {
      if (dest !== "ALL" && b.to !== dest) return false;
      if (busType !== "ALL" && b.busType !== busType) return false;
      return true;
    }).slice(0, 8);
  }, [dest, busType]);

  function toggleSeat(busId: string, s: string) {
    setPickedSeats((prev) => {
      const cur = prev[busId] || [];
      if (cur.includes(s)) return { ...prev, [busId]: cur.filter((x) => x !== s) };
      if (cur.length >= 6) return prev;
      return { ...prev, [busId]: [...cur, s] };
    });
  }

  function bookBus(b: DemoBusService) {
    const seats = pickedSeats[b.id]?.length ? pickedSeats[b.id] : ["L2"];
    const subtotal = b.price * seats.length;
    setCheckoutOrder({
      serviceType: "BUS",
      title: `${b.operator} — ${b.busName}`,
      subtitle: `${b.from} → ${b.to} • ${date} • Dep ${b.departure} • Seat(s): ${seats.join(", ")}`,
      imageUrl: "/images/vehicle-luxury-bus.jpg",
      pickupLocation: `${b.boardingPoints[0]}`,
      dropLocation: `${b.droppingPoints[0]}`,
      pickupDate: date,
      pickupTime: b.departure,
      passengers: seats.length,
      subtotalAmount: subtotal,
      gstRate: 5,
      lineItems: [{ label: `${seats.length} Seat(s) [${seats.join(", ")}] × ${formatINR(b.price)}`, amount: subtotal }],
      note: b.cancellationNote,
      metadata: { operator: b.operator, busName: b.busName, seats },
    });
  }

  return (
    <div className="space-y-4">
      {/* Compact RedBus-style Search Bar */}
      <div className="grid gap-3 rounded-2xl border border-ivory-border bg-ivory/70 p-3.5 sm:grid-cols-3">
        <div>
          <label className="label-royal flex items-center gap-1"><Bus className="h-3 w-3" /> Route (From Jaipur)</label>
          <select value={dest} onChange={(e) => setDest(e.target.value)} className="input-royal bg-white py-2 text-xs">
            <option value="ALL">All Routes ({DEMO_BUSES.length} buses)</option>
            {BUS_DESTINATIONS.map((d) => (
              <option key={d} value={d}>Jaipur → {d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-royal flex items-center gap-1"><Calendar className="h-3 w-3" /> Journey Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-royal bg-white py-2 text-xs" />
        </div>
        <div>
          <label className="label-royal">Bus Type</label>
          <select value={busType} onChange={(e) => setBusType(e.target.value)} className="input-royal bg-white py-2 text-xs">
            <option value="ALL">All AC & Coach Buses</option>
            <option value="Volvo Multi-Axle">Volvo Multi-Axle</option>
            <option value="BharatBenz AC">BharatBenz AC</option>
            <option value="AC Sleeper">AC Sleeper</option>
            <option value="AC Seater/Sleeper">AC Seater/Sleeper</option>
            <option value="AC Seater">AC Seater</option>
            <option value="Mini Coach">Mini Coach (27–35S)</option>
          </select>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-bold text-navy-900">
          Showing {visibleBuses.length} of {DEMO_BUSES.length} Buses (RedBus-style Live Schedule & Amenities)
        </p>
        <Link href="/buses" className="inline-flex items-center gap-1 font-bold text-navy-900 hover:text-gold-700">
          View All {DEMO_BUSES.length} Buses & Full Seat Map <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* RedBus-Style Horizontal Cards */}
      <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
        {visibleBuses.map((b) => {
          const isOpen = openBusId === b.id;
          const seats = pickedSeats[b.id] || [];
          const lowSeats = b.seatsLeft <= 10;

          return (
            <article key={b.id} className="overflow-hidden rounded-2xl border border-ivory-border bg-white shadow-sm transition hover:border-gold-400">
              <div className="grid gap-3 p-3.5 sm:p-4 lg:grid-cols-12 lg:items-center">
                {/* Operator */}
                <div className="lg:col-span-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h4 className="font-display text-base font-bold text-navy-950">{b.operator}</h4>
                    <span className="inline-flex items-center gap-0.5 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      <Star className="h-2.5 w-2.5 fill-current" /> {b.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-[11px] text-navy-600">{b.busName}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    <span className="rounded bg-navy-900 px-1.5 py-0.5 text-[9px] font-bold text-gold-200">{b.busType}</span>
                    {b.liveTracking && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-blue-50 px-1.5 py-0.5 text-[9px] font-bold text-blue-700">
                        <Navigation className="h-2.5 w-2.5" /> Live GPS
                      </span>
                    )}
                    {b.womenFriendly && (
                      <span className="rounded bg-pink-50 px-1.5 py-0.5 text-[9px] font-bold text-pink-700">Ladies Seat</span>
                    )}
                  </div>
                </div>

                {/* Departure -> Duration -> Arrival */}
                <div className="flex items-center justify-between gap-2 lg:col-span-4">
                  <div>
                    <p className="text-lg font-bold text-navy-950">{b.departure}</p>
                    <p className="text-[10px] text-navy-500">{b.from}</p>
                  </div>
                  <div className="flex-1 px-2 text-center">
                    <p className="flex items-center justify-center gap-0.5 text-[10px] font-semibold text-navy-500">
                      <Clock className="h-3 w-3" /> {b.duration}
                    </p>
                    <div className="my-1 h-0.5 w-full bg-gradient-to-r from-navy-200 via-gold-500 to-navy-200" />
                    <p className="truncate text-[9px] text-navy-500">{b.boardingPoints[0]}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-navy-950">{b.arrival}</p>
                    <p className="text-[10px] text-navy-500">{b.to}</p>
                  </div>
                </div>

                {/* Price + Seat Button */}
                <div className="flex items-center justify-between gap-3 border-t border-ivory-border pt-2.5 lg:col-span-4 lg:justify-end lg:border-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <p className="text-[10px] text-navy-500">Starts from</p>
                    <p className="font-display text-xl font-bold text-navy-950">{formatINR(b.price)}</p>
                    <p className={`text-[10px] font-semibold ${lowSeats ? "text-rose-600" : "text-emerald-700"}`}>
                      {b.seatsLeft} seats left
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenBusId(isOpen ? "" : b.id)}
                    className={
                      isOpen
                        ? "inline-flex items-center gap-1 rounded-full bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800"
                        : "btn-gold px-4 py-2 text-xs"
                    }
                  >
                    <Armchair className="h-3.5 w-3.5" /> {isOpen ? "Hide" : "Select Seats"}
                  </button>
                </div>
              </div>

              {/* Amenities Footer Strip */}
              <div className="flex flex-wrap items-center gap-1.5 border-t border-ivory-border bg-ivory/60 px-4 py-2 text-[10px] text-navy-700">
                <span className="font-bold text-navy-900">Facilities:</span>
                {b.amenities.map((a) => (
                  <span key={a} className="inline-flex items-center gap-0.5 rounded bg-white px-1.5 py-0.5 font-medium border border-ivory-border">
                    {a === "Free Wi-Fi" && <Wifi className="h-2.5 w-2.5 text-gold-600" />}
                    {a === "Charging Port" && <Zap className="h-2.5 w-2.5 text-gold-600" />}
                    {a}
                  </span>
                ))}
              </div>

              {/* Inline Seat Picker Drawer */}
              {isOpen && (
                <div className="grid gap-4 border-t border-ivory-border bg-ivory-warm/70 p-4 sm:grid-cols-12">
                  <div className="sm:col-span-7">
                    <p className="mb-2 text-[11px] font-bold text-navy-900">Quick Seat Picker (Tap seats — Lower & Upper)</p>
                    <div className="grid grid-cols-6 gap-1.5">
                      {COMPACT_SEATS.map((s) => {
                        const booked = s === "L3" || s === "U4";
                        const active = seats.includes(s);
                        return (
                          <button
                            key={s}
                            type="button"
                            disabled={booked}
                            onClick={() => toggleSeat(b.id, s)}
                            className={`rounded-lg border py-1.5 text-[11px] font-bold ${
                              booked
                                ? "cursor-not-allowed border-navy-100 bg-navy-100 text-navy-400"
                                : active
                                ? "border-gold-600 bg-gold-500 text-navy-950"
                                : "border-navy-200 bg-white text-navy-800 hover:border-gold-400"
                            }`}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-[10px] text-navy-600">
                      <CheckCircle2 className="mr-1 inline h-3 w-3 text-emerald-600" />
                      Boarding: {b.boardingPoints[0]} • Drop: {b.droppingPoints[0]}
                    </p>
                  </div>
                  <div className="flex flex-col justify-between rounded-xl border border-ivory-border bg-white p-3 text-xs sm:col-span-5">
                    <div>
                      <p className="text-navy-500">Selected: <strong className="font-mono text-navy-950">{seats.length ? seats.join(", ") : "L2 (default)"}</strong></p>
                      <p className="mt-1 font-display text-xl font-bold text-navy-950">
                        {formatINR(b.price * Math.max(1, seats.length))}
                      </p>
                      <p className="text-[10px] text-navy-500">+ 5% GST • {b.cancellationNote}</p>
                    </div>
                    <button type="button" onClick={() => bookBus(b)} className="btn-gold mt-3 w-full py-2 text-xs">
                      Proceed to UPI Checkout
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <p className="flex items-center gap-1 text-[11px] text-navy-500">
          <ShieldCheck className="h-3.5 w-3.5 text-gold-600" /> Demo RedBus-style catalog • Real-time API adapter ready
        </p>
        <Link href="/buses" className="btn-navy py-2 text-xs">
          View All {DEMO_BUSES.length} Buses & Full Seat Picker <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <CheckoutModal order={checkoutOrder} onClose={() => setCheckoutOrder(null)} />
    </div>
  );
}
