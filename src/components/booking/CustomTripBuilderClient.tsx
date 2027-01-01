"use client";

import React, { useState } from "react";
import { Plus, Trash2, CheckCircle2, MessageCircle, Compass } from "lucide-react";

interface StopItem {
  city: string;
  nights: number;
  notes: string;
}

export function CustomTripBuilderClient({ whatsapp }: { whatsapp: string }) {
  const [stops, setStops] = useState<StopItem[]>([
    { city: "Jaipur", nights: 2, notes: "Heritage sightseeing" },
    { city: "Udaipur", nights: 2, notes: "Lake Pichola & palaces" },
  ]);
  const [startDate, setStartDate] = useState("");
  const [passengers, setPassengers] = useState(4);
  const [vehiclePref, setVehiclePref] = useState("SUV / MPV");
  const [hotelPref, setHotelPref] = useState("Include hotel options");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ referenceId: string; whatsappUrl: string } | null>(null);

  const totalNights = stops.reduce((acc, s) => acc + (Number(s.nights) || 0), 0);

  function addStop() {
    setStops((prev) => [...prev, { city: "", nights: 1, notes: "" }]);
  }

  function removeStop(index: number) {
    setStops((prev) => prev.filter((_, i) => i !== index));
  }

  function updateStop(index: number, patch: Partial<StopItem>) {
    setStops((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const routeLabel = stops.map((s) => `${s.city} (${s.nights}N)`).join(" -> ");
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType: "CUSTOM_TRIP",
          pickupLocation: stops[0]?.city || "Jaipur",
          dropLocation: routeLabel.slice(0, 250),
          pickupDate: startDate,
          passengers,
          customerName,
          customerPhone,
          customerEmail,
          specialRequests,
          metadata: {
            stops,
            totalNights,
            vehiclePref,
            hotelPref,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to submit custom trip request");
      setResult({
        referenceId: data.booking.referenceId,
        whatsappUrl: data.whatsappUrl || `https://wa.me/${whatsapp.replace(/\D/g, "")}`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="card-royal mx-auto max-w-xl p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h2 className="mt-4 font-display text-2xl font-bold text-navy-950">
          Custom Trip Saved!
        </h2>
        <p className="mt-2 text-sm text-navy-600">
          Our travel planners will craft a day-wise plan and transparent quote for your itinerary.
        </p>
        <div className="mt-5 rounded-xl border border-gold-300 bg-gold-50 p-4">
          <p className="text-xs font-semibold uppercase text-gold-800">Reference ID</p>
          <p className="mt-1 font-mono text-2xl font-bold text-navy-950">{result.referenceId}</p>
        </div>
        <a
          href={result.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-500"
        >
          <MessageCircle className="h-4 w-4" /> Discuss on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card-royal space-y-6 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-gold-600" />
          <h2 className="font-display text-xl font-bold text-navy-950">Plan Your Stops</h2>
        </div>
        <span className="badge-gold">
          Total: {totalNights + 1} Days / {totalNights} Nights
        </span>
      </div>

      <div className="space-y-3">
        {stops.map((stop, idx) => (
          <div
            key={idx}
            className="grid gap-3 rounded-xl border border-ivory-border bg-ivory p-4 sm:grid-cols-12"
          >
            <div className="sm:col-span-4">
              <label className="label-royal">Destination {idx + 1}</label>
              <input
                required
                value={stop.city}
                onChange={(e) => updateStop(idx, { city: e.target.value })}
                placeholder="City / Temple"
                className="input-royal"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-royal">Nights</label>
              <input
                type="number"
                min={0}
                max={30}
                value={stop.nights}
                onChange={(e) => updateStop(idx, { nights: Number(e.target.value) })}
                className="input-royal"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="label-royal">Preferences / Sightseeing</label>
              <input
                value={stop.notes}
                onChange={(e) => updateStop(idx, { notes: e.target.value })}
                placeholder="Optional notes"
                className="input-royal"
              />
            </div>
            <div className="flex items-end sm:col-span-1">
              {stops.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeStop(idx)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
                  aria-label="Remove stop"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
        <button type="button" onClick={addStop} className="btn-navy py-2 text-xs">
          <Plus className="h-4 w-4" /> Add Another Destination
        </button>
      </div>

      <div className="grid gap-4 border-t border-ivory-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="label-royal">Preferred Start Date</label>
          <input
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="input-royal"
          />
        </div>
        <div>
          <label className="label-royal">Travellers</label>
          <input
            type="number"
            min={1}
            max={60}
            value={passengers}
            onChange={(e) => setPassengers(Number(e.target.value))}
            className="input-royal"
          />
        </div>
        <div>
          <label className="label-royal">Vehicle Preference</label>
          <select value={vehiclePref} onChange={(e) => setVehiclePref(e.target.value)} className="input-royal">
            <option>Executive Sedan</option>
            <option>SUV / MPV</option>
            <option>Tempo Traveller</option>
            <option>Need Advice</option>
          </select>
        </div>
        <div>
          <label className="label-royal">Hotel Assistance</label>
          <select value={hotelPref} onChange={(e) => setHotelPref(e.target.value)} className="input-royal">
            <option>Include hotel options</option>
            <option>Vehicle only (hotels arranged)</option>
            <option>Heritage / Premium stays</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label-royal">Full Name *</label>
          <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="input-royal" />
        </div>
        <div>
          <label className="label-royal">Mobile Number *</label>
          <input required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="10-digit mobile" className="input-royal" />
        </div>
        <div>
          <label className="label-royal">Email</label>
          <input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="input-royal" />
        </div>
      </div>

      <div>
        <label className="label-royal">Additional Notes</label>
        <textarea
          rows={3}
          value={specialRequests}
          onChange={(e) => setSpecialRequests(e.target.value)}
          placeholder="Senior citizen needs, temple darshan priorities, flight/train arrival details..."
          className="input-royal"
        />
      </div>

      {error && <p className="text-sm font-medium text-rose-700">{error}</p>}
      <button type="submit" disabled={submitting} className="btn-gold">
        {submitting ? "Submitting..." : "Get Custom Quote"}
      </button>
    </form>
  );
}
