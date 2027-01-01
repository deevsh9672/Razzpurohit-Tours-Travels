"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  LogOut,
  FileDown,
  CreditCard,
  Trash2,
  Star,
  Heart,
  Users,
  Gift,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { formatDateIN, formatINR } from "@/lib/utils";

interface AccountData {
  user: { id: string; name: string; email: string | null; phone: string | null; role: string; referralCode: string | null };
  bookings: Array<{
    id: string;
    referenceId: string;
    serviceType: string;
    status: string;
    paymentStatus: string;
    pickupLocation: string | null;
    dropLocation: string | null;
    pickupDate: string | null;
    totalAmount: number | null;
    paidAmount: number;
    package?: { titleEn: string } | null;
    reviews: Array<{ id: string; rating: number; isApproved: boolean }>;
  }>;
  travellers: Array<{ id: string; name: string; age: number | null; relation: string | null; phone: string | null }>;
  wishlist: Array<{ id: string; package: { id: string; slug: string; titleEn: string; imageUrl: string | null; durationDays: number; durationNights: number; priceFrom: number | null } }>;
  referrals: Array<{ id: string; status: string; createdAt: string }>;
  razorpayEnabled: boolean;
}

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

export function AccountClient() {
  const [data, setData] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"login" | "register" | "otp">("login");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [activeTab, setActiveTab] = useState<"bookings" | "travellers" | "wishlist" | "referrals">("bookings");

  // Auth inputs
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regRef, setRegRef] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  // Traveller form
  const [tName, setTName] = useState("");
  const [tAge, setTAge] = useState("");
  const [tRel, setTRel] = useState("");

  // Review state
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  async function loadAccount() {
    setLoading(true);
    try {
      const res = await fetch("/api/account/profile");
      if (res.status === 401) {
        setData(null);
      } else if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAccount();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    const j = await res.json();
    if (!res.ok) return setError(j.error || "Login failed");
    await loadAccount();
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: regName, email: regEmail, phone: regPhone, password, referralCode: regRef }),
    });
    const j = await res.json();
    if (!res.ok) return setError(j.error || "Registration failed");
    await loadAccount();
  }

  async function handleOtpRequest(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    const res = await fetch("/api/auth/otp/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: otpEmail }),
    });
    const j = await res.json();
    if (!res.ok) return setError(j.error || "OTP request failed");
    setOtpSent(true);
    setInfo(j.message || "OTP sent to your email.");
  }

  async function handleOtpVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: otpEmail, code: otpCode }),
    });
    const j = await res.json();
    if (!res.ok) return setError(j.error || "Invalid OTP");
    await loadAccount();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setData(null);
  }

  async function addTraveller(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/account/travellers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: tName, age: tAge ? Number(tAge) : undefined, relation: tRel }),
    });
    if (res.ok) {
      setTName("");
      setTAge("");
      setTRel("");
      loadAccount();
    }
  }

  async function deleteTraveller(id: string) {
    await fetch(`/api/account/travellers?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    loadAccount();
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewBookingId) return;
    setError("");
    setInfo("");
    const res = await fetch("/api/account/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: reviewBookingId, rating, comment }),
    });
    const j = await res.json();
    if (!res.ok) return setError(j.error || "Failed to submit review");
    setInfo("Review submitted for admin approval. Thank you!");
    setReviewBookingId(null);
    setComment("");
    loadAccount();
  }

  async function payWithRazorpay(bookingId: string, type: "ADVANCE" | "FULL") {
    setError("");
    const res = await fetch("/api/payments/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, type }),
    });
    const order = await res.json();
    if (!res.ok) return setError(order.error || "Unable to start payment");

    if (!window.Razorpay) {
      await new Promise<void>((resolve) => {
        const s = document.createElement("script");
        s.src = "https://checkout.razorpay.com/v1/checkout.js";
        s.onload = () => resolve();
        document.head.appendChild(s);
      });
    }
    if (!window.Razorpay) return setError("Unable to load Razorpay checkout script.");

    const rzp = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: "Razzpurohit Tours & Travels",
      description: `Booking ${order.bookingRef} (${type})`,
      order_id: order.orderId,
      prefill: { name: order.customerName, email: order.customerEmail, contact: order.customerPhone },
      theme: { color: "#091326" },
      handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        const vRes = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(resp),
        });
        if (vRes.ok) {
          setInfo("Payment verified successfully!");
          loadAccount();
        } else {
          setError("Payment verification failed. Contact 9079053287.");
        }
      },
    });
    rzp.open();
  }

  if (loading) {
    return <div className="card-royal mx-auto max-w-md p-10 text-center text-sm text-navy-600">Loading account...</div>;
  }

  if (!data) {
    return (
      <div className="card-royal mx-auto max-w-md p-6 sm:p-8">
        <div className="mb-5 flex gap-1.5 rounded-xl bg-ivory-warm p-1 text-xs font-bold">
          {(["login", "register", "otp"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setError(""); setInfo(""); }}
              className={`flex-1 rounded-lg py-2 capitalize transition ${
                mode === m ? "bg-navy-900 text-gold-200" : "text-navy-700"
              }`}
            >
              {m === "otp" ? "Email OTP" : m}
            </button>
          ))}
        </div>

        {error && <p className="mb-3 flex items-center gap-1.5 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700"><AlertCircle className="h-4 w-4 shrink-0" />{error}</p>}
        {info && <p className="mb-3 flex items-center gap-1.5 rounded-lg bg-emerald-50 p-2.5 text-xs text-emerald-700"><CheckCircle2 className="h-4 w-4 shrink-0" />{info}</p>}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="label-royal">Email or Mobile</label>
              <input required value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="input-royal" />
            </div>
            <div>
              <label className="label-royal">Password</label>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-royal" />
            </div>
            <button type="submit" className="btn-gold w-full">Sign In</button>
            {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && (
              <div className="rounded-xl border border-gold-300/60 bg-gold-50 p-3 text-xs text-navy-800">
                <p className="font-bold text-navy-950">Demo Customer Account:</p>
                <p className="mt-0.5 text-[11px] text-navy-700">demo.customer@razzpurohittours.com / DemoUser@2026</p>
                <button
                  type="button"
                  onClick={() => { setIdentifier("demo.customer@razzpurohittours.com"); setPassword("DemoUser@2026"); }}
                  className="mt-2 rounded-lg border border-navy-200 bg-white px-2.5 py-1 font-semibold hover:bg-navy-50"
                >
                  Autofill Demo Customer
                </button>
              </div>
            )}
          </form>
        )}

        {mode === "register" && (
          <form onSubmit={handleRegister} className="space-y-3">
            <div><label className="label-royal">Full Name</label><input required value={regName} onChange={(e) => setRegName(e.target.value)} className="input-royal" /></div>
            <div><label className="label-royal">Email</label><input required type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className="input-royal" /></div>
            <div><label className="label-royal">Mobile</label><input required value={regPhone} onChange={(e) => setRegPhone(e.target.value)} className="input-royal" /></div>
            <div><label className="label-royal">Password (min 8 chars + number)</label><input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-royal" /></div>
            <div><label className="label-royal">Referral Code (Optional)</label><input value={regRef} onChange={(e) => setRegRef(e.target.value.toUpperCase())} className="input-royal uppercase" /></div>
            <button type="submit" className="btn-gold w-full">Create Account</button>
          </form>
        )}

        {mode === "otp" && (
          !otpSent ? (
            <form onSubmit={handleOtpRequest} className="space-y-3.5">
              <div><label className="label-royal">Registered Email</label><input required type="email" value={otpEmail} onChange={(e) => setOtpEmail(e.target.value)} className="input-royal" /></div>
              <button type="submit" className="btn-gold w-full">Send 6-Digit OTP</button>
            </form>
          ) : (
            <form onSubmit={handleOtpVerify} className="space-y-3.5">
              <div><label className="label-royal">Enter OTP</label><input required value={otpCode} onChange={(e) => setOtpCode(e.target.value)} placeholder="6-digit code" className="input-royal font-mono tracking-widest" /></div>
              <button type="submit" className="btn-gold w-full">Verify & Sign In</button>
            </form>
          )
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="card-royal flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-950">Welcome, {data.user.name}</h2>
          <p className="text-sm text-navy-600">{data.user.email} • {data.user.phone}</p>
        </div>
        <div className="flex items-center gap-3">
          {data.user.referralCode && (
            <span className="badge-gold"><Gift className="h-3.5 w-3.5" /> Code: {data.user.referralCode}</span>
          )}
          <button type="button" onClick={handleLogout} className="btn-navy py-2 text-xs">
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </div>

      {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {info && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{info}</p>}

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["bookings", "Bookings & PDFs"],
            ["travellers", "Saved Travellers"],
            ["wishlist", "Wishlist"],
            ["referrals", "Referrals"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setActiveTab(k)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              activeTab === k ? "bg-navy-900 text-gold-200" : "border border-ivory-border bg-white text-navy-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "bookings" && (
        <div className="space-y-4">
          {data.bookings.length === 0 ? (
            <div className="card-royal p-10 text-center">
              <p className="text-sm text-navy-600">No bookings linked to your account yet.</p>
              <Link href="/cabs" className="btn-gold mt-4 text-xs">Book Your First Trip</Link>
            </div>
          ) : (
            data.bookings.map((b) => (
              <div key={b.id} className="card-royal p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-bold text-navy-950">{b.referenceId}</p>
                    <p className="text-xs text-navy-600">
                      {b.serviceType} • {b.pickupLocation || "—"} → {b.dropLocation || "—"} • {formatDateIN(b.pickupDate)}
                    </p>
                  </div>
                  <span className="badge-gold">{b.status} • {b.paymentStatus}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-ivory-border text-xs">
                  <span className="mr-auto font-semibold text-navy-900">
                    Total: {formatINR(b.totalAmount)} | Paid: ₹{b.paidAmount}
                  </span>
                  <a href={`/api/bookings/pdf?referenceId=${encodeURIComponent(b.referenceId)}&type=QUOTATION`} className="btn-navy py-1.5 px-3 text-xs">
                    <FileDown className="h-3.5 w-3.5" /> Quotation
                  </a>
                  <a href={`/api/bookings/pdf?referenceId=${encodeURIComponent(b.referenceId)}&type=INVOICE`} className="btn-navy py-1.5 px-3 text-xs">
                    <FileDown className="h-3.5 w-3.5" /> Invoice
                  </a>
                  {data.razorpayEnabled && b.totalAmount && b.paidAmount < b.totalAmount && (
                    <button type="button" onClick={() => payWithRazorpay(b.id, "ADVANCE")} className="btn-gold py-1.5 px-3 text-xs">
                      <CreditCard className="h-3.5 w-3.5" /> Pay Advance
                    </button>
                  )}
                  {b.status === "COMPLETED" && b.reviews.length === 0 && (
                    <button type="button" onClick={() => setReviewBookingId(b.id)} className="rounded-full border border-gold-400 px-3 py-1.5 text-xs font-bold text-gold-800">
                      <Star className="mr-1 inline h-3.5 w-3.5" /> Write Review
                    </button>
                  )}
                </div>
                {reviewBookingId === b.id && (
                  <form onSubmit={submitReview} className="space-y-2 rounded-xl bg-ivory p-4">
                    <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="input-royal w-32 py-1.5 text-xs">
                      {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} Stars</option>)}
                    </select>
                    <textarea required rows={2} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your genuine trip experience..." className="input-royal text-xs" />
                    <button type="submit" className="btn-gold py-1.5 px-4 text-xs">Submit for Approval</button>
                  </form>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "travellers" && (
        <div className="card-royal space-y-5 p-6">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Users className="h-5 w-5 text-gold-600" /> Saved Travellers</h3>
          <form onSubmit={addTraveller} className="grid gap-3 sm:grid-cols-4">
            <input required value={tName} onChange={(e) => setTName(e.target.value)} placeholder="Full Name" className="input-royal" />
            <input type="number" value={tAge} onChange={(e) => setTAge(e.target.value)} placeholder="Age" className="input-royal" />
            <input value={tRel} onChange={(e) => setTRel(e.target.value)} placeholder="Relation" className="input-royal" />
            <button type="submit" className="btn-gold text-xs">Save Traveller</button>
          </form>
          <div className="space-y-2">
            {data.travellers.map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-xl border border-ivory-border p-3 text-sm">
                <span><strong>{t.name}</strong> {t.age ? `(${t.age})` : ""} {t.relation ? `• ${t.relation}` : ""}</span>
                <button type="button" onClick={() => deleteTraveller(t.id)} className="text-rose-600 hover:text-rose-800"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "wishlist" && (
        <div className="grid gap-4 md:grid-cols-3">
          {data.wishlist.length === 0 ? (
            <div className="card-royal col-span-full p-8 text-center text-sm text-navy-600">
              <Heart className="mx-auto mb-2 h-8 w-8 text-gold-500" /> No saved packages yet.
            </div>
          ) : (
            data.wishlist.map((w) => (
              <Link key={w.id} href={`/packages/${w.package.slug}`} className="card-royal overflow-hidden">
                {w.package.imageUrl && <img src={w.package.imageUrl} alt={w.package.titleEn} className="h-36 w-full object-cover" />}
                <div className="p-4">
                  <p className="font-display text-base font-bold">{w.package.titleEn}</p>
                  <p className="text-xs text-navy-500">{w.package.durationDays}D/{w.package.durationNights}N • {formatINR(w.package.priceFrom)}</p>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {activeTab === "referrals" && (
        <div className="card-royal p-6">
          <h3 className="font-display text-lg font-bold">Your Referral Code</h3>
          <p className="mt-2 font-mono text-2xl font-bold text-gold-700">{data.user.referralCode}</p>
          <p className="mt-1 text-sm text-navy-600">Share this code with friends and family during signup.</p>
          <p className="mt-4 text-xs font-semibold text-navy-800">Total Referrals: {data.referrals.length}</p>
        </div>
      )}
    </div>
  );
}
