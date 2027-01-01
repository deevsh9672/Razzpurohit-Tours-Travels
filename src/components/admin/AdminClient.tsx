"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  CalendarCheck2,
  Car,
  FileText,
  IndianRupee,
  Download,
  AlertTriangle,
  LogOut,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { formatDateIN, formatINR } from "@/lib/utils";

type AdminTab = "overview" | "bookings" | "fleet" | "rates" | "content" | "finance";

export function AdminClient() {
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [checking, setChecking] = useState(true);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");

  const [tab, setTab] = useState<AdminTab>("overview");
  const [overview, setOverview] = useState<any>(null);
  const [bookingsData, setBookingsData] = useState<any>({ bookings: [], drivers: [], vehicles: [] });
  const [fleet, setFleet] = useState<any>({ categories: [], vehicles: [], drivers: [] });
  const [content, setContent] = useState<any>({ packages: [], coupons: [], faqs: [], settings: [], reviews: [], followUps: [], chatLeads: [] });
  const [finance, setFinance] = useState<any>({ payments: [], expenses: [] });
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [flash, setFlash] = useState("");

  // Quick form states
  const [newExp, setNewExp] = useState({ category: "Fuel", amount: "", expenseDate: new Date().toISOString().slice(0, 10), description: "" });
  const [newCoupon, setNewCoupon] = useState({ code: "", discountType: "PERCENT", discountValue: "", description: "" });
  const [newFollowUp, setNewFollowUp] = useState({ contactName: "", contactPhone: "", dueDate: new Date().toISOString().slice(0, 10), note: "" });
  const [newVehicle, setNewVehicle] = useState({ registrationNo: "", model: "", categoryId: "", rcExpiry: "", insuranceExpiry: "", permitExpiry: "" });
  const [newDriver, setNewDriver] = useState({ name: "", phone: "", password: "", licenseNumber: "", licenseExpiry: "" });

  async function checkAuth() {
    setChecking(true);
    try {
      const res = await fetch("/api/auth/me");
      const j = await res.json();
      if (j.user && (j.user.role === "OWNER" || j.user.role === "STAFF")) {
        setUser(j.user);
      } else {
        setUser(null);
      }
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    checkAuth();
  }, []);

  async function loadTabData(target: AdminTab) {
    if (target === "overview") {
      const r = await fetch("/api/admin/overview");
      if (r.ok) setOverview(await r.json());
    } else if (target === "bookings") {
      const r = await fetch(`/api/admin/bookings?status=${encodeURIComponent(statusFilter)}&q=${encodeURIComponent(searchQ)}`);
      if (r.ok) setBookingsData(await r.json());
    } else if (target === "fleet" || target === "rates") {
      const r = await fetch("/api/admin/fleet");
      if (r.ok) {
        const j = await r.json();
        setFleet(j);
        if (!newVehicle.categoryId && j.categories?.[0]?.id) {
          setNewVehicle((v) => ({ ...v, categoryId: j.categories[0].id }));
        }
      }
    } else if (target === "content") {
      const r = await fetch("/api/admin/content");
      if (r.ok) setContent(await r.json());
    } else if (target === "finance") {
      const r = await fetch("/api/admin/finance");
      if (r.ok) setFinance(await r.json());
    }
  }

  useEffect(() => {
    if (user) loadTabData(tab);
  }, [user, tab, statusFilter]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    const j = await res.json();
    if (!res.ok) return setLoginErr(j.error || "Login failed");
    if (j.user.role !== "OWNER" && j.user.role !== "STAFF") {
      return setLoginErr("Access restricted to Owner or Staff accounts.");
    }
    setUser(j.user);
  }

  async function updateBooking(id: string, patch: Record<string, unknown>) {
    const res = await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      setFlash("Booking updated.");
      loadTabData("bookings");
      setTimeout(() => setFlash(""), 2500);
    }
  }

  async function saveRate(cat: any) {
    const res = await fetch("/api/admin/fleet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "rate",
        id: cat.id,
        ratePerKm: cat.ratePerKm,
        minKmPerDay: cat.minKmPerDay,
        driverAllowancePerDay: cat.driverAllowancePerDay,
        nightCharge: cat.nightCharge,
        airportBaseFare: cat.airportBaseFare,
        localPackage8h80km: cat.localPackage8h80km,
      }),
    });
    if (res.ok) {
      setFlash(`Saved rates for ${cat.nameEn}.`);
      setTimeout(() => setFlash(""), 2500);
    }
  }

  async function addVehicle(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/fleet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "vehicle", ...newVehicle }),
    });
    if (res.ok) {
      setFlash("Vehicle added.");
      setNewVehicle({ ...newVehicle, registrationNo: "", model: "" });
      loadTabData("fleet");
    }
  }

  async function addDriver(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/fleet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "driver", ...newDriver }),
    });
    if (res.ok) {
      setFlash("Driver account created.");
      setNewDriver({ name: "", phone: "", password: "", licenseNumber: "", licenseExpiry: "" });
      loadTabData("fleet");
    }
  }

  async function addExpense(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newExp),
    });
    if (res.ok) {
      setFlash("Expense recorded.");
      setNewExp({ ...newExp, amount: "", description: "" });
      loadTabData("finance");
    }
  }

  async function saveCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "coupon", ...newCoupon }),
    });
    if (res.ok) {
      setFlash("Coupon created.");
      setNewCoupon({ code: "", discountType: "PERCENT", discountValue: "", description: "" });
      loadTabData("content");
    }
  }

  async function saveFollowUp(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "followup", ...newFollowUp }),
    });
    if (res.ok) {
      setFlash("Follow-up scheduled.");
      setNewFollowUp({ ...newFollowUp, contactName: "", contactPhone: "", note: "" });
      loadTabData("content");
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "setting", settings: content.settings }),
    });
    if (res.ok) {
      setFlash("Settings saved.");
      setTimeout(() => setFlash(""), 2500);
    }
  }

  if (checking) {
    return <div className="flex min-h-screen items-center justify-center bg-ivory text-sm">Loading admin portal...</div>;
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-jali p-4">
        <div className="w-full max-w-md rounded-3xl border border-gold-400/35 bg-white p-8 shadow-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-700">Razzpurohit Control Panel</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-navy-950">Admin Sign In</h1>
          <p className="mt-1 text-xs text-navy-500">Restricted to Owner & Staff roles.</p>
          {loginErr && <p className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">{loginErr}</p>}
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div><label className="label-royal">Email or Phone</label><input required value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="input-royal" /></div>
            <div><label className="label-royal">Password</label><input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-royal" /></div>
            <button type="submit" className="btn-gold w-full">Sign In</button>
          </form>
          {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && (
            <div className="mt-4 rounded-xl border border-gold-300/60 bg-gold-50 p-3 text-xs text-navy-800">
              <p className="font-bold text-navy-950">Demo Login (click to autofill):</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => { setIdentifier("owner@razzpurohittours.com"); setPassword("DemoOwner@2026"); }}
                  className="rounded-lg border border-navy-200 bg-white px-2.5 py-1 font-semibold hover:bg-navy-50"
                >
                  Owner
                </button>
                <button
                  type="button"
                  onClick={() => { setIdentifier("staff@razzpurohittours.com"); setPassword("DemoStaff@2026"); }}
                  className="rounded-lg border border-navy-200 bg-white px-2.5 py-1 font-semibold hover:bg-navy-50"
                >
                  Staff
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-navy-600">Owner: owner@razzpurohittours.com / DemoOwner@2026</p>
            </div>
          )}
          <Link href="/" className="mt-5 block text-center text-xs font-semibold text-navy-600 hover:underline">
            ← Back to Public Website
          </Link>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: any }> = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "bookings", label: "Bookings", icon: CalendarCheck2 },
    { id: "fleet", label: "Fleet & Drivers", icon: Car },
    { id: "rates", label: "Fare Rates", icon: IndianRupee },
    { id: "content", label: "CRM & CMS", icon: FileText },
    { id: "finance", label: "Finance & Reports", icon: Download },
  ];

  return (
    <div className="min-h-screen bg-ivory">
      <header className="sticky top-0 z-30 border-b border-gold-500/25 bg-navy-950 px-4 py-3 text-white sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xs text-gold-300 hover:underline flex items-center gap-1">
              <ArrowLeft className="h-3.5 w-3.5" /> Site
            </Link>
            <h1 className="font-display text-lg font-bold text-gold-200">Razzpurohit Admin</h1>
            <span className="rounded-full bg-gold-500/20 px-2.5 py-0.5 text-[11px] font-bold text-gold-300">{user.role}</span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span>{user.name}</span>
            <button
              type="button"
              onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); setUser(null); }}
              className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 hover:border-gold-400"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  tab === item.id ? "bg-gold-gradient text-navy-950" : "bg-navy-900 text-ivory-warm/80 hover:bg-navy-800"
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:p-6 space-y-6">
        {flash && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4" /> {flash}
          </div>
        )}

        {/* OVERVIEW */}
        {tab === "overview" && overview && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Total Bookings", overview.stats.totalBookings],
                ["New Enquiries", overview.stats.newCount],
                ["Confirmed Trips", overview.stats.confirmedCount],
                ["Verified Revenue", `₹${overview.stats.revenueVerified}`],
                ["Total Expenses", `₹${overview.stats.totalExpenses}`],
                ["Pending Follow-Ups", overview.stats.pendingFollowUps],
                ["Pending Reviews", overview.stats.pendingReviews],
                ["Chat / Contact Leads", overview.stats.chatLeads],
              ].map(([label, val]) => (
                <div key={String(label)} className="card-royal p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-navy-500">{label}</p>
                  <p className="mt-2 font-display text-3xl font-bold text-navy-950">{val}</p>
                </div>
              ))}
            </div>

            {(overview.alerts.vehicles.length > 0 || overview.alerts.drivers.length > 0) && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-amber-900">
                  <AlertTriangle className="h-5 w-5" /> Document Expiry Alerts (Within 30 Days)
                </h2>
                <ul className="mt-3 space-y-1 text-sm text-amber-900">
                  {overview.alerts.vehicles.map((v: any) => (
                    <li key={v.id}>
                      Vehicle <strong>{v.registrationNo}</strong> ({v.model}) — RC: {formatDateIN(v.rcExpiry)}, Ins: {formatDateIN(v.insuranceExpiry)}, Permit: {formatDateIN(v.permitExpiry)}
                    </li>
                  ))}
                  {overview.alerts.drivers.map((d: any) => (
                    <li key={d.id}>
                      Driver <strong>{d.user.name}</strong> — Licence Expiry: {formatDateIN(d.licenseExpiry)}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="card-royal p-5">
              <h2 className="font-display text-lg font-bold text-navy-950">Recent Activity Log</h2>
              <div className="mt-3 divide-y divide-ivory-border text-xs">
                {overview.recentActivity.map((log: any) => (
                  <div key={log.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                    <span><strong>{log.action}</strong> ({log.entityType}) by {log.user?.name || log.role || "System"}</span>
                    <span className="text-navy-500">{new Date(log.createdAt).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BOOKINGS */}
        {tab === "bookings" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-royal w-40 py-2 text-xs">
                  <option value="">All Statuses</option>
                  {["NEW", "CONTACTED", "CONFIRMED", "COMPLETED", "CANCELLED"].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <input value={searchQ} onChange={(e) => setSearchQ(e.target.value)} placeholder="Search ref, name, phone..." className="input-royal w-56 py-2 text-xs" />
                <button type="button" onClick={() => loadTabData("bookings")} className="btn-navy py-2 text-xs">Search</button>
              </div>
              <a href="/api/admin/bookings/export" className="btn-gold py-2 text-xs">
                <Download className="h-4 w-4" /> Export CSV
              </a>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-ivory-border bg-white shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-navy-950 text-gold-200 uppercase">
                  <tr>
                    <th className="p-3">Ref / Guest</th>
                    <th className="p-3">Service & Route</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Driver / Vehicle</th>
                    <th className="p-3">Total INR</th>
                    <th className="p-3">PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-border">
                  {bookingsData.bookings.map((b: any) => (
                    <tr key={b.id}>
                      <td className="p-3">
                        <p className="font-mono font-bold text-navy-950">{b.referenceId}</p>
                        <p>{b.customerName} • {b.customerPhone}</p>
                        {b.cancellationRequested && <span className="text-[10px] font-bold text-rose-700">Cancel Requested</span>}
                      </td>
                      <td className="p-3">
                        <p className="font-semibold">{b.serviceType} {b.cabTripType ? `(${b.cabTripType})` : ""}</p>
                        <p className="text-navy-600">{b.pickupLocation || "—"} → {b.dropLocation || "—"}</p>
                        <p className="text-navy-500">{formatDateIN(b.pickupDate)}</p>
                      </td>
                      <td className="p-3">
                        <select
                          defaultValue={b.status}
                          onChange={(e) => updateBooking(b.id, { status: e.target.value })}
                          className="input-royal py-1 text-xs w-32"
                        >
                          {["NEW", "CONTACTED", "CONFIRMED", "COMPLETED", "CANCELLED"].map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td className="p-3 space-y-1">
                        <select
                          defaultValue={b.driverId || ""}
                          onChange={(e) => updateBooking(b.id, { driverId: e.target.value || null })}
                          className="input-royal py-1 text-xs w-36"
                        >
                          <option value="">No Driver</option>
                          {bookingsData.drivers.map((d: any) => <option key={d.id} value={d.id}>{d.user.name}</option>)}
                        </select>
                        <select
                          defaultValue={b.vehicleId || ""}
                          onChange={(e) => updateBooking(b.id, { vehicleId: e.target.value || null })}
                          className="input-royal py-1 text-xs w-36"
                        >
                          <option value="">No Vehicle</option>
                          {bookingsData.vehicles.map((v: any) => <option key={v.id} value={v.id}>{v.registrationNo}</option>)}
                        </select>
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          defaultValue={b.totalAmount ?? ""}
                          placeholder="Quote"
                          onBlur={(e) => updateBooking(b.id, { totalAmount: e.target.value ? Number(e.target.value) : null })}
                          className="input-royal w-24 py-1 text-xs"
                        />
                      </td>
                      <td className="p-3">
                        <a href={`/api/bookings/pdf?referenceId=${encodeURIComponent(b.referenceId)}&type=INVOICE`} className="font-bold text-gold-700 hover:underline">
                          PDF
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* FLEET & DRIVERS */}
        {tab === "fleet" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card-royal space-y-4 p-5">
              <h2 className="font-display text-xl font-bold">Add Vehicle</h2>
              <form onSubmit={addVehicle} className="grid gap-3 sm:grid-cols-2">
                <input required value={newVehicle.registrationNo} onChange={(e) => setNewVehicle({ ...newVehicle, registrationNo: e.target.value })} placeholder="RJ14XX0000" className="input-royal" />
                <input required value={newVehicle.model} onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })} placeholder="Model name" className="input-royal" />
                <select value={newVehicle.categoryId} onChange={(e) => setNewVehicle({ ...newVehicle, categoryId: e.target.value })} className="input-royal">
                  {fleet.categories.map((c: any) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
                </select>
                <input type="date" value={newVehicle.rcExpiry} onChange={(e) => setNewVehicle({ ...newVehicle, rcExpiry: e.target.value })} title="RC Expiry" className="input-royal" />
                <input type="date" value={newVehicle.insuranceExpiry} onChange={(e) => setNewVehicle({ ...newVehicle, insuranceExpiry: e.target.value })} title="Insurance Expiry" className="input-royal" />
                <button type="submit" className="btn-gold text-xs">Add Vehicle</button>
              </form>
              <div className="divide-y divide-ivory-border text-xs">
                {fleet.vehicles.map((v: any) => (
                  <div key={v.id} className="flex justify-between py-2">
                    <span><strong>{v.registrationNo}</strong> • {v.model}</span>
                    <span className="text-navy-500">Ins: {formatDateIN(v.insuranceExpiry)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-royal space-y-4 p-5">
              <h2 className="font-display text-xl font-bold">Add Driver</h2>
              <form onSubmit={addDriver} className="grid gap-3 sm:grid-cols-2">
                <input required value={newDriver.name} onChange={(e) => setNewDriver({ ...newDriver, name: e.target.value })} placeholder="Full Name" className="input-royal" />
                <input required value={newDriver.phone} onChange={(e) => setNewDriver({ ...newDriver, phone: e.target.value })} placeholder="10-digit mobile" className="input-royal" />
                <input required type="password" value={newDriver.password} onChange={(e) => setNewDriver({ ...newDriver, password: e.target.value })} placeholder="Temp Password (8+)" className="input-royal" />
                <input required value={newDriver.licenseNumber} onChange={(e) => setNewDriver({ ...newDriver, licenseNumber: e.target.value })} placeholder="License Number" className="input-royal" />
                <input type="date" value={newDriver.licenseExpiry} onChange={(e) => setNewDriver({ ...newDriver, licenseExpiry: e.target.value })} title="License Expiry" className="input-royal" />
                <button type="submit" className="btn-gold text-xs">Create Driver</button>
              </form>
              <div className="divide-y divide-ivory-border text-xs">
                {fleet.drivers.map((d: any) => (
                  <div key={d.id} className="flex justify-between py-2">
                    <span><strong>{d.user.name}</strong> • {d.user.phone}</span>
                    <span className="text-navy-500">DL: {d.licenseNumber}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* RATES */}
        {tab === "rates" && (
          <div className="space-y-4">
            <p className="text-sm text-navy-600">
              Leave fields blank to display <strong>&ldquo;Get Quote&rdquo;</strong>. Once saved, the cab fare calculator automatically uses these real rates.
            </p>
            {fleet.categories.map((cat: any, idx: number) => (
              <div key={cat.id} className="card-royal grid gap-3 p-5 sm:grid-cols-6 items-end">
                <div className="sm:col-span-6">
                  <h3 className="font-display text-lg font-bold text-navy-950">{cat.nameEn}</h3>
                </div>
                <div><label className="label-royal">₹ / km</label><input type="number" value={cat.ratePerKm ?? ""} onChange={(e) => { const next = [...fleet.categories]; next[idx].ratePerKm = e.target.value ? Number(e.target.value) : null; setFleet({ ...fleet, categories: next }); }} className="input-royal py-2 text-xs" /></div>
                <div><label className="label-royal">Min km/day</label><input type="number" value={cat.minKmPerDay ?? ""} onChange={(e) => { const next = [...fleet.categories]; next[idx].minKmPerDay = e.target.value ? Number(e.target.value) : null; setFleet({ ...fleet, categories: next }); }} className="input-royal py-2 text-xs" /></div>
                <div><label className="label-royal">Driver/Day</label><input type="number" value={cat.driverAllowancePerDay ?? ""} onChange={(e) => { const next = [...fleet.categories]; next[idx].driverAllowancePerDay = e.target.value ? Number(e.target.value) : null; setFleet({ ...fleet, categories: next }); }} className="input-royal py-2 text-xs" /></div>
                <div><label className="label-royal">Night Charge</label><input type="number" value={cat.nightCharge ?? ""} onChange={(e) => { const next = [...fleet.categories]; next[idx].nightCharge = e.target.value ? Number(e.target.value) : null; setFleet({ ...fleet, categories: next }); }} className="input-royal py-2 text-xs" /></div>
                <div><label className="label-royal">Airport Flat</label><input type="number" value={cat.airportBaseFare ?? ""} onChange={(e) => { const next = [...fleet.categories]; next[idx].airportBaseFare = e.target.value ? Number(e.target.value) : null; setFleet({ ...fleet, categories: next }); }} className="input-royal py-2 text-xs" /></div>
                <button type="button" onClick={() => saveRate(cat)} className="btn-gold py-2 text-xs">Save Rates</button>
              </div>
            ))}
          </div>
        )}

        {/* CRM & CMS */}
        {tab === "content" && (
          <div className="space-y-6">
            {/* Follow-ups */}
            <div className="card-royal space-y-4 p-5">
              <h2 className="font-display text-xl font-bold">CRM Follow-Up Reminders</h2>
              <form onSubmit={saveFollowUp} className="grid gap-3 sm:grid-cols-5">
                <input required value={newFollowUp.contactName} onChange={(e) => setNewFollowUp({ ...newFollowUp, contactName: e.target.value })} placeholder="Customer Name" className="input-royal py-2 text-xs" />
                <input required value={newFollowUp.contactPhone} onChange={(e) => setNewFollowUp({ ...newFollowUp, contactPhone: e.target.value })} placeholder="Phone" className="input-royal py-2 text-xs" />
                <input required type="date" value={newFollowUp.dueDate} onChange={(e) => setNewFollowUp({ ...newFollowUp, dueDate: e.target.value })} className="input-royal py-2 text-xs" />
                <input required value={newFollowUp.note} onChange={(e) => setNewFollowUp({ ...newFollowUp, note: e.target.value })} placeholder="Note" className="input-royal py-2 text-xs" />
                <button type="submit" className="btn-gold py-2 text-xs">Schedule</button>
              </form>
              <div className="divide-y divide-ivory-border text-xs">
                {content.followUps.map((f: any) => (
                  <div key={f.id} className="flex items-center justify-between py-2">
                    <span><strong>{f.contactName}</strong> ({f.contactPhone}) — {f.note} • Due {formatDateIN(f.dueDate)}</span>
                    {f.status === "PENDING" ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch("/api/admin/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "followup_done", id: f.id }) });
                          loadTabData("content");
                        }}
                        className="font-bold text-emerald-700 hover:underline"
                      >
                        Mark Done
                      </button>
                    ) : (
                      <span className="text-navy-400">DONE</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Coupons */}
            <div className="card-royal space-y-4 p-5">
              <h2 className="font-display text-xl font-bold">Coupons</h2>
              <form onSubmit={saveCoupon} className="grid gap-3 sm:grid-cols-5">
                <input required value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} placeholder="CODE" className="input-royal py-2 text-xs uppercase" />
                <select value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })} className="input-royal py-2 text-xs">
                  <option value="PERCENT">Percent %</option>
                  <option value="FLAT">Flat INR</option>
                </select>
                <input required type="number" value={newCoupon.discountValue} onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })} placeholder="Value" className="input-royal py-2 text-xs" />
                <input value={newCoupon.description} onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })} placeholder="Description" className="input-royal py-2 text-xs" />
                <button type="submit" className="btn-gold py-2 text-xs">Create Coupon</button>
              </form>
              <div className="flex flex-wrap gap-2 text-xs">
                {content.coupons.map((c: any) => (
                  <span key={c.id} className="badge-gold">{c.code} ({c.discountType === "PERCENT" ? `${c.discountValue}%` : `₹${c.discountValue}`})</span>
                ))}
              </div>
            </div>

            {/* Reviews Moderation */}
            <div className="card-royal space-y-3 p-5">
              <h2 className="font-display text-xl font-bold">Review Moderation</h2>
              {content.reviews.length === 0 ? (
                <p className="text-xs text-navy-500">No customer reviews submitted yet.</p>
              ) : (
                content.reviews.map((r: any) => (
                  <div key={r.id} className="flex items-center justify-between gap-4 border-b border-ivory-border pb-2 text-xs">
                    <span><strong>{r.user.name}</strong> ({r.rating}★) — {r.comment}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "review_approve", id: r.id, isApproved: !r.isApproved }) });
                        loadTabData("content");
                      }}
                      className="btn-navy py-1 px-3 text-[11px]"
                    >
                      {r.isApproved ? "Hide" : "Approve"}
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Site Settings (Owner only) */}
            {user.role === "OWNER" && (
              <form onSubmit={saveSettings} className="card-royal space-y-4 p-5">
                <h2 className="font-display text-xl font-bold">Brand, GST & SEO Settings</h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {content.settings.map((s: any, idx: number) => (
                    <div key={s.key}>
                      <label className="label-royal">{s.key.replace(/_/g, " ")}</label>
                      <input
                        value={s.value}
                        onChange={(e) => {
                          const next = [...content.settings];
                          next[idx] = { ...s, value: e.target.value };
                          setContent({ ...content, settings: next });
                        }}
                        className="input-royal py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
                <button type="submit" className="btn-gold text-xs">Save Settings</button>
              </form>
            )}
          </div>
        )}

        {/* FINANCE & REPORTS */}
        {tab === "finance" && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
              <a href="/api/admin/reports/excel" className="btn-gold py-2 text-xs"><Download className="h-4 w-4" /> Download Excel Report</a>
              <a href="/api/admin/reports/pdf" className="btn-navy py-2 text-xs"><Download className="h-4 w-4" /> Download PDF Report</a>
            </div>
            <div className="card-royal space-y-4 p-5">
              <h2 className="font-display text-xl font-bold">Add Expense</h2>
              <form onSubmit={addExpense} className="grid gap-3 sm:grid-cols-5">
                <select value={newExp.category} onChange={(e) => setNewExp({ ...newExp, category: e.target.value })} className="input-royal py-2 text-xs">
                  {["Fuel", "Maintenance", "Driver Payout", "Toll/Parking", "Office", "Marketing"].map((c) => <option key={c}>{c}</option>)}
                </select>
                <input required type="number" value={newExp.amount} onChange={(e) => setNewExp({ ...newExp, amount: e.target.value })} placeholder="Amount INR" className="input-royal py-2 text-xs" />
                <input required type="date" value={newExp.expenseDate} onChange={(e) => setNewExp({ ...newExp, expenseDate: e.target.value })} className="input-royal py-2 text-xs" />
                <input value={newExp.description} onChange={(e) => setNewExp({ ...newExp, description: e.target.value })} placeholder="Description" className="input-royal py-2 text-xs" />
                <button type="submit" className="btn-gold py-2 text-xs">Record Expense</button>
              </form>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="card-royal p-5">
                <h3 className="font-display text-lg font-bold">Payments</h3>
                <div className="mt-3 divide-y divide-ivory-border text-xs">
                  {finance.payments.map((p: any) => (
                    <div key={p.id} className="flex justify-between py-2">
                      <span><strong>{p.booking.referenceId}</strong> • {formatINR(p.amount)}</span>
                      <span>{p.status}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card-royal p-5">
                <h3 className="font-display text-lg font-bold">Expenses</h3>
                <div className="mt-3 divide-y divide-ivory-border text-xs">
                  {finance.expenses.map((e: any) => (
                    <div key={e.id} className="flex justify-between py-2">
                      <span><strong>{e.category}</strong> • {formatDateIN(e.expenseDate)}</span>
                      <span>₹{e.amount}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
