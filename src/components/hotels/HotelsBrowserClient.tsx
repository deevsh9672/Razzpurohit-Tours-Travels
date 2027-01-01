"use client";

import React, { useMemo, useState } from "react";
import {
  MapPin,
  Star,
  Calendar,
  Users,
  BedDouble,
  CheckCircle2,
  Search,
  Sparkles,
  Coffee,
  SlidersHorizontal,
} from "lucide-react";
import { DEMO_HOTELS, HOTEL_CITIES, calculateNights, type DemoHotel, type HotelRoomType } from "@/lib/demo-catalog";
import { formatINR } from "@/lib/utils";
import { CheckoutModal, type CheckoutOrder } from "@/components/booking/CheckoutModal";

function getDefaultDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

export function HotelsBrowserClient() {
  const [city, setCity] = useState("ALL");
  const [checkIn, setCheckIn] = useState(() => getDefaultDate(3));
  const [checkOut, setCheckOut] = useState(() => getDefaultDate(5));
  const [roomsCount, setRoomsCount] = useState(1);
  const [guests, setGuests] = useState(2);
  const [minStars, setMinStars] = useState(0);
  const [sortBy, setSortBy] = useState<"recommended" | "price_asc" | "rating">("recommended");
  const [expandedHotelId, setExpandedHotelId] = useState<string>(DEMO_HOTELS[0].id);
  const [includeBreakfast, setIncludeBreakfast] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [checkoutOrder, setCheckoutOrder] = useState<CheckoutOrder | null>(null);

  const nights = calculateNights(checkIn, checkOut);

  const filteredHotels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = DEMO_HOTELS.filter((h) => {
      if (city !== "ALL" && h.city !== city) return false;
      if (minStars > 0 && h.stars < minStars) return false;
      if (q && !`${h.name} ${h.city} ${h.area} ${h.category} ${h.amenities.join(" ")}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.rooms[0].pricePerNight - b.rooms[0].pricePerNight);
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [city, minStars, searchQuery, sortBy]);

  function openRoomCheckout(hotel: DemoHotel, room: HotelRoomType) {
    const key = `${hotel.id}-${room.id}`;
    const withBf = Boolean(includeBreakfast[key]);
    const roomCost = room.pricePerNight * nights * roomsCount;
    const bfCost = withBf ? room.breakfastExtra * nights * roomsCount : 0;
    const subtotal = roomCost + bfCost;
    const gstRate = room.pricePerNight >= 7500 ? 18 : 12;

    setCheckoutOrder({
      serviceType: "HOTEL",
      title: `${hotel.name}`,
      subtitle: `${room.name} • ${roomsCount} Room(s), ${nights} Night(s), ${guests} Guest(s) • ${hotel.area}, ${hotel.city}`,
      imageUrl: hotel.imageUrl,
      pickupLocation: `${hotel.name}, ${hotel.city}`,
      dropLocation: `${room.name} (${withBf ? "With Breakfast" : "Room Only"})`,
      pickupDate: checkIn,
      returnDate: checkOut,
      passengers: guests,
      subtotalAmount: subtotal,
      gstRate,
      lineItems: [
        { label: `${room.name} × ${roomsCount} room(s) × ${nights} night(s)`, amount: roomCost },
        ...(withBf ? [{ label: `Breakfast Plan (${roomsCount} room × ${nights} night)`, amount: bfCost }] : []),
      ],
      note: `Check-in ${hotel.checkIn} • Check-out ${hotel.checkOut} • Demo hotel inventory for preview.`,
      metadata: { hotelName: hotel.name, city: hotel.city, roomType: room.name, roomsCount, nights, guests, withBreakfast: withBf },
    });
  }

  return (
    <div className="space-y-8">
      {/* Live Hotel Search & Room Calculator Bar */}
      <div className="card-royal -mt-12 relative z-10 p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-navy-900">
            <Sparkles className="h-3.5 w-3.5 text-gold-600" /> {DEMO_HOTELS.length} Curated Hotels • Instant Room & Night Calculator (Demo Data)
          </span>
          <span className="text-xs font-semibold text-emerald-700">
            Calculated for {roomsCount} Room{roomsCount > 1 ? "s" : ""} × {nights} Night{nights > 1 ? "s" : ""}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <label className="label-royal">City / Destination</label>
            <select value={city} onChange={(e) => setCity(e.target.value)} className="input-royal">
              <option value="ALL">All Cities ({DEMO_HOTELS.length} hotels)</option>
              {HOTEL_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c} ({DEMO_HOTELS.filter((h) => h.city === c).length})
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="label-royal flex items-center gap-1"><Calendar className="h-3 w-3" /> Check-In</label>
            <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="input-royal" />
          </div>
          <div className="lg:col-span-2">
            <label className="label-royal flex items-center gap-1"><Calendar className="h-3 w-3" /> Check-Out</label>
            <input type="date" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} className="input-royal" />
          </div>
          <div className="lg:col-span-1">
            <label className="label-royal flex items-center gap-1"><BedDouble className="h-3 w-3" /> Rooms</label>
            <select value={roomsCount} onChange={(e) => setRoomsCount(Number(e.target.value))} className="input-royal">
              {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-1">
            <label className="label-royal flex items-center gap-1"><Users className="h-3 w-3" /> Guests</label>
            <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="input-royal">
              {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <label className="label-royal flex items-center gap-1"><Search className="h-3 w-3" /> Search Hotel / Amenity</label>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pool, Heritage, MI Road, Airport..."
              className="input-royal"
            />
          </div>
        </div>

        {/* Filter & Sort Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ivory-border pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="flex items-center gap-1 font-bold text-navy-700"><SlidersHorizontal className="h-3.5 w-3.5" /> Stars:</span>
            {[0, 3, 4, 5].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setMinStars(st)}
                className={`rounded-full px-3 py-1 font-bold transition ${
                  minStars === st ? "bg-navy-900 text-gold-200" : "bg-ivory-warm text-navy-700 hover:bg-gold-100"
                }`}
              >
                {st === 0 ? "All Stars" : `${st}★ & up`}
              </button>
            ))}
          </div>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="rounded-xl border border-ivory-border bg-white px-3 py-1.5 text-xs font-semibold text-navy-800">
            <option value="recommended">Sort: Recommended</option>
            <option value="price_asc">Sort: Price Low → High</option>
            <option value="rating">Sort: Guest Rating</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-navy-950">
          {filteredHotels.length} Hotel{filteredHotels.length === 1 ? "" : "s"} Available
          {city !== "ALL" ? ` in ${city}` : ""}
        </h2>
        <p className="text-xs text-navy-500">Showing total estimated stay cost for {roomsCount} room(s) × {nights} night(s)</p>
      </div>

      {/* Hotel Cards */}
      {filteredHotels.length === 0 ? (
        <div className="card-royal p-12 text-center text-sm text-navy-600">
          No hotels match your current filter. Try selecting &ldquo;All Cities&rdquo; or clearing the search box.
        </div>
      ) : (
        <div className="space-y-6">
          {filteredHotels.map((hotel) => {
            const cheapest = hotel.rooms[0];
            const estTotal = cheapest.pricePerNight * nights * roomsCount;
            const isOpen = expandedHotelId === hotel.id;

            return (
              <article key={hotel.id} className="card-royal overflow-hidden transition hover:shadow-royal">
                <div className="grid gap-0 lg:grid-cols-12">
                  <div className="relative h-56 bg-navy-900 lg:col-span-4 lg:h-auto">
                    <img src={hotel.imageUrl} alt={hotel.name} className="h-full w-full object-cover" loading="lazy" />
                    {hotel.badge && (
                      <span className="absolute left-3 top-3 rounded-full bg-gold-500 px-3 py-1 text-[11px] font-bold text-navy-950 shadow">
                        {hotel.badge}
                      </span>
                    )}
                    <span className="absolute bottom-3 left-3 rounded-full bg-navy-950/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                      {hotel.category}
                    </span>
                  </div>

                  <div className="flex flex-col p-5 sm:p-6 lg:col-span-5">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex text-gold-500">
                        {Array.from({ length: hotel.stars }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </span>
                      <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
                        {hotel.rating.toFixed(1)}
                      </span>
                      <span className="text-[11px] text-navy-500">({hotel.reviewCount} demo ratings)</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-bold text-navy-950">{hotel.name}</h3>
                    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-gold-700">
                      <MapPin className="h-3.5 w-3.5" /> {hotel.area}, {hotel.city} • {hotel.distanceNote}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {hotel.amenities.map((a) => (
                        <span key={a} className="rounded-lg bg-ivory-warm px-2.5 py-1 text-[11px] font-medium text-navy-700">
                          {a}
                        </span>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-emerald-700">
                      {hotel.highlights.map((hl) => (
                        <span key={hl} className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> {hl}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between border-t border-ivory-border bg-ivory/60 p-5 lg:col-span-3 lg:border-l lg:border-t-0">
                    <div className="text-left lg:text-right">
                      <p className="text-[11px] uppercase tracking-wider text-navy-500">Starts per night</p>
                      <p className="font-display text-2xl font-bold text-navy-950">{formatINR(cheapest.pricePerNight)}</p>
                      <p className="mt-1 text-xs font-bold text-gold-700">
                        {formatINR(estTotal)} total ({roomsCount}R × {nights}N)
                      </p>
                      <p className="text-[10px] text-navy-500">+ GST & optional breakfast</p>
                    </div>
                    <div className="mt-4 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedHotelId(isOpen ? "" : hotel.id)}
                        className="btn-navy w-full py-2.5 text-xs"
                      >
                        {isOpen ? "Hide Rooms" : `Select Rooms (${hotel.rooms.length})`}
                      </button>
                      <button
                        type="button"
                        onClick={() => openRoomCheckout(hotel, cheapest)}
                        className="btn-gold w-full py-2.5 text-xs"
                      >
                        Quick Book & Pay
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expandable Room Types with Live Calculator */}
                {isOpen && (
                  <div className="border-t border-ivory-border bg-ivory-warm/50 p-4 sm:p-6">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wider text-navy-800">
                      Available Room Categories — Automatic Price Calculation ({roomsCount} Room{roomsCount > 1 ? "s" : ""} × {nights} Night{nights > 1 ? "s" : ""})
                    </p>
                    <div className="grid gap-3">
                      {hotel.rooms.map((room) => {
                        const key = `${hotel.id}-${room.id}`;
                        const withBf = Boolean(includeBreakfast[key]);
                        const baseStay = room.pricePerNight * nights * roomsCount;
                        const bfStay = withBf ? room.breakfastExtra * nights * roomsCount : 0;
                        const gstRate = room.pricePerNight >= 7500 ? 18 : 12;
                        const gst = Math.round(((baseStay + bfStay) * gstRate) / 100);
                        const finalStay = baseStay + bfStay + gst;

                        return (
                          <div key={room.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-ivory-border bg-white p-4 sm:flex-row sm:items-center">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-display text-lg font-bold text-navy-950">{room.name}</h4>
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${room.refundable ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                                  {room.refundable ? "Free Cancellation" : "Non-Refundable Saver"}
                                </span>
                              </div>
                              <p className="text-xs text-navy-600">
                                {room.bedType} • Max {room.maxAdults} Adults/room • {room.sizeSqFt} sq.ft
                              </p>
                              <label className="mt-1 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-navy-800">
                                <input
                                  type="checkbox"
                                  checked={withBf}
                                  onChange={(e) => setIncludeBreakfast({ ...includeBreakfast, [key]: e.target.checked })}
                                  className="rounded border-navy-300"
                                />
                                <Coffee className="h-3.5 w-3.5 text-gold-600" />
                                Add Breakfast Buffet (+{formatINR(room.breakfastExtra)}/room/night)
                              </label>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1">
                              <div className="text-left sm:text-right">
                                <p className="text-[11px] text-navy-500">
                                  {formatINR(room.pricePerNight)} × {roomsCount}R × {nights}N {withBf ? `+ BF ${formatINR(bfStay)}` : ""}
                                </p>
                                <p className="font-display text-2xl font-bold text-navy-950">{formatINR(finalStay)}</p>
                                <p className="text-[10px] text-emerald-700">Incl. {gstRate}% GST • Pay 25% advance or full</p>
                              </div>
                              <button type="button" onClick={() => openRoomCheckout(hotel, room)} className="btn-gold py-2.5 text-xs">
                                Select & Checkout
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <CheckoutModal order={checkoutOrder} onClose={() => setCheckoutOrder(null)} />
    </div>
  );
}
