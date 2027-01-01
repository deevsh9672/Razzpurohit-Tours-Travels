"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Car, Play, Square, MapPin, LogOut, CheckCircle2 } from "lucide-react";
import { formatDateIN } from "@/lib/utils";

export function DriverClient() {
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [checking, setChecking] = useState(true);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [trips, setTrips] = useState<any[]>([]);
  const [odometer, setOdometer] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState("");

  async function load() {
    setChecking(true);
    try {
      const meRes = await fetch("/api/auth/me");
      const me = await meRes.json();
      if (me.user && (me.user.role === "DRIVER" || me.user.role === "OWNER")) {
        setUser(me.user);
        const tr = await fetch("/api/driver/trips");
        if (tr.ok) {
          const j = await tr.json();
          setTrips(j.trips || []);
        }
      } else {
        setUser(null);
      }
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    const j = await res.json();
    if (!res.ok) return setErr(j.error || "Login failed");
    if (j.user.role !== "DRIVER" && j.user.role !== "OWNER") {
      return setErr("Access restricted to Driver accounts.");
    }
    load();
  }

  async function tripAction(bookingId: string, action: "START" | "END") {
    setMsg("");
    setErr("");
    const res = await fetch("/api/driver/trips", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingId,
        action,
        odometer: odometer[bookingId] ? Number(odometer[bookingId]) : undefined,
        consent: Boolean(consent[bookingId]),
      }),
    });
    const j = await res.json();
    if (!res.ok) return setErr(j.error || "Action failed");
    setMsg(action === "START" ? "Trip started." : "Trip completed.");
    load();
  }

  function shareLocation(bookingId: string) {
    if (!consent[bookingId]) {
      setErr("Please tick the location sharing consent checkbox first.");
      return;
    }
    if (!navigator.geolocation) {
      setErr("Geolocation is not supported on this device.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const res = await fetch("/api/driver/trips", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId,
            action: "LOCATION",
            consent: true,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          }),
        });
        if (res.ok) setMsg("Location shared with dispatch desk.");
        else setErr("Unable to share location.");
      },
      () => setErr("Location permission denied.")
    );
  }

  if (checking) return <div className="flex min-h-screen items-center justify-center bg-ivory text-sm">Loading driver panel...</div>;

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-jali p-4">
        <div className="w-full max-w-md rounded-3xl border border-gold-400/35 bg-white p-8 shadow-2xl">
          <Car className="h-9 w-9 text-gold-600" />
          <h1 className="mt-2 font-display text-2xl font-bold text-navy-950">Driver Portal</h1>
          <p className="text-xs text-navy-500">Sign in to manage assigned trips & odometer logs.</p>
          {err && <p className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">{err}</p>}
          <form onSubmit={login} className="mt-5 space-y-4">
            <div><label className="label-royal">Mobile or Email</label><input required value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="input-royal" /></div>
            <div><label className="label-royal">Password</label><input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-royal" /></div>
            <button type="submit" className="btn-gold w-full">Sign In</button>
          </form>
          {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && (
            <div className="mt-4 rounded-xl border border-gold-300/60 bg-gold-50 p-3 text-xs text-navy-800">
              <p className="font-bold text-navy-950">Demo Driver Account:</p>
              <p className="mt-0.5 text-[11px] text-navy-700">demo.driver@razzpurohittours.com / DemoDriver@2026</p>
              <button
                type="button"
                onClick={() => { setIdentifier("demo.driver@razzpurohittours.com"); setPassword("DemoDriver@2026"); }}
                className="mt-2 rounded-lg border border-navy-200 bg-white px-2.5 py-1 font-semibold hover:bg-navy-50"
              >
                Autofill Demo Driver
              </button>
            </div>
          )}
          <Link href="/" className="mt-4 block text-center text-xs text-navy-600 hover:underline">← Back Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory">
      <header className="flex items-center justify-between bg-navy-950 px-5 py-4 text-white">
        <div>
          <h1 className="font-display text-lg font-bold text-gold-200">Driver Console</h1>
          <p className="text-xs text-ivory-warm/75">{user.name}</p>
        </div>
        <button
          type="button"
          onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); setUser(null); }}
          className="inline-flex items-center gap-1 rounded-full border border-white/25 px-3 py-1.5 text-xs"
        >
          <LogOut className="h-3.5 w-3.5" /> Logout
        </button>
      </header>

      <main className="mx-auto max-w-3xl p-4 sm:p-6 space-y-4">
        {msg && <p className="flex items-center gap-1.5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4" />{msg}</p>}
        {err && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}

        {trips.length === 0 ? (
          <div className="card-royal p-10 text-center text-sm text-navy-600">
            No trips currently assigned to you.
          </div>
        ) : (
          trips.map((trip) => (
            <div key={trip.id} className="card-royal space-y-4 p-5">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-mono text-sm font-bold text-navy-950">{trip.referenceId}</p>
                  <p className="text-sm font-semibold text-navy-800">{trip.customerName} • {trip.customerPhone}</p>
                  <p className="text-xs text-navy-600">{trip.pickupLocation || "—"} → {trip.dropLocation || "—"} • {formatDateIN(trip.pickupDate)}</p>
                </div>
                <span className="badge-gold">{trip.status}</span>
              </div>

              {trip.status !== "COMPLETED" && (
                <div className="space-y-3 border-t border-ivory-border pt-4">
                  <input
                    type="number"
                    value={odometer[trip.id] || ""}
                    onChange={(e) => setOdometer({ ...odometer, [trip.id]: e.target.value })}
                    placeholder={trip.startedAt ? "Closing odometer (km)" : "Opening odometer (km)"}
                    className="input-royal text-sm"
                  />
                  <label className="flex items-center gap-2 text-xs text-navy-700">
                    <input
                      type="checkbox"
                      checked={Boolean(consent[trip.id])}
                      onChange={(e) => setConsent({ ...consent, [trip.id]: e.target.checked })}
                    />
                    I consent to share my GPS location with dispatch only while this trip is active.
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {!trip.startedAt ? (
                      <button type="button" onClick={() => tripAction(trip.id, "START")} className="btn-gold py-2 text-xs">
                        <Play className="h-3.5 w-3.5" /> Start Trip
                      </button>
                    ) : (
                      <>
                        <button type="button" onClick={() => shareLocation(trip.id)} className="btn-navy py-2 text-xs">
                          <MapPin className="h-3.5 w-3.5" /> Send Location Ping
                        </button>
                        <button type="button" onClick={() => tripAction(trip.id, "END")} className="btn-gold py-2 text-xs">
                          <Square className="h-3.5 w-3.5" /> End Trip
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </main>
    </div>
  );
}
