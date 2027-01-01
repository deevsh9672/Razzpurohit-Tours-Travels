"use client";

import React, { useState } from "react";
import { Search, AlertCircle, CheckCircle2, FileDown, XCircle } from "lucide-react";
import { formatDateIN, formatINR } from "@/lib/utils";

interface TrackedBooking {
  referenceId: string;
  serviceType: string;
  cabTripType: string | null;
  status: string;
  paymentStatus: string;
  customerName: string;
  pickupLocation: string | null;
  dropLocation: string | null;
  pickupDate: string | null;
  returnDate: string | null;
  passengers: number;
  totalAmount: number | null;
  paidAmount: number;
  cancellationRequested: boolean;
  driver: { name: string; phone: string | null } | null;
  vehicle: { registrationNo: string; model: string } | null;
}

const STATUS_BADGES: Record<string, string> = {
  NEW: "bg-sky-100 text-sky-800",
  CONTACTED: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-emerald-100 text-emerald-800",
  COMPLETED: "bg-navy-100 text-navy-800",
  CANCELLED: "bg-rose-100 text-rose-800",
};

export function TrackBookingClient() {
  const [referenceId, setReferenceId] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState<TrackedBooking | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelSubmitting, setCancelSubmitting] = useState(false);
  const [cancelMsg, setCancelMsg] = useState("");

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setBooking(null);
    setCancelMsg("");
    try {
      const res = await fetch("/api/bookings/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referenceId, phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking not found");
      setBooking(data.booking);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to find booking");
    } finally {
      setLoading(false);
    }
  }

  async function handleCancelRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!booking) return;
    setCancelSubmitting(true);
    setCancelMsg("");
    try {
      const res = await fetch("/api/bookings/cancel-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceId: booking.referenceId,
          phone,
          reason: cancelReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit cancellation request");
      setBooking({ ...booking, cancellationRequested: true });
      setCancelMsg("Cancellation request submitted. Our team will contact you shortly.");
      setCancelReason("");
    } catch (err) {
      setCancelMsg(err instanceof Error ? err.message : "Failed to submit request");
    } finally {
      setCancelSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <form onSubmit={handleTrack} className="card-royal grid gap-4 p-6 sm:grid-cols-12">
        <div className="sm:col-span-5">
          <label className="label-royal">Booking Reference ID</label>
          <input
            required
            value={referenceId}
            onChange={(e) => setReferenceId(e.target.value.toUpperCase())}
            placeholder="e.g. RPT-2026-AB12CD34"
            className="input-royal font-mono uppercase"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="label-royal">Registered Mobile</label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile"
            className="input-royal"
          />
        </div>
        <div className="flex items-end sm:col-span-3">
          <button type="submit" disabled={loading} className="btn-gold w-full">
            <Search className="h-4 w-4" />
            {loading ? "Checking..." : "Track"}
          </button>
        </div>
        {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold-300/60 bg-gold-50 px-3 py-2 text-xs text-navy-800 sm:col-span-12">
            <span>Demo booking: <strong className="font-mono">RPT-DEMO-1002</strong> / <strong>9876543210</strong></span>
            <button
              type="button"
              onClick={() => { setReferenceId("RPT-DEMO-1002"); setPhone("9876543210"); }}
              className="rounded-lg border border-navy-200 bg-white px-2.5 py-1 font-semibold hover:bg-navy-50"
            >
              Autofill Demo Booking
            </button>
          </div>
        )}
      </form>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="h-5 w-5 shrink-0" /> {error}
        </div>
      )}

      {booking && (
        <div className="card-royal space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-border pb-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-navy-500">Booking Reference</p>
              <h2 className="font-mono text-2xl font-bold text-navy-950">{booking.referenceId}</h2>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-3.5 py-1 text-xs font-bold ${
                  STATUS_BADGES[booking.status] || "bg-slate-100 text-slate-800"
                }`}
              >
                {booking.status}
              </span>
              {booking.cancellationRequested && (
                <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                  Cancellation Requested
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <div><span className="text-navy-500">Guest:</span> <strong>{booking.customerName}</strong></div>
            <div><span className="text-navy-500">Service:</span> <strong>{booking.serviceType}{booking.cabTripType ? ` (${booking.cabTripType})` : ""}</strong></div>
            <div><span className="text-navy-500">Route:</span> <strong>{booking.pickupLocation || "—"} → {booking.dropLocation || "—"}</strong></div>
            <div><span className="text-navy-500">Travel Date:</span> <strong>{formatDateIN(booking.pickupDate)}</strong></div>
            <div><span className="text-navy-500">Passengers:</span> <strong>{booking.passengers}</strong></div>
            <div><span className="text-navy-500">Total Amount:</span> <strong>{formatINR(booking.totalAmount)}</strong></div>
            <div><span className="text-navy-500">Amount Paid:</span> <strong>{booking.paidAmount > 0 ? formatINR(booking.paidAmount) : "₹0"}</strong></div>
            <div><span className="text-navy-500">Payment Status:</span> <strong>{booking.paymentStatus}</strong></div>
          </div>

          {booking.driver && (
            <div className="rounded-xl border border-gold-300 bg-gold-50 p-4 text-sm">
              <p className="font-bold text-navy-950">Assigned Chauffeur & Vehicle</p>
              <p className="mt-1 text-navy-800">
                Driver: <strong>{booking.driver.name}</strong> {booking.driver.phone ? `• ${booking.driver.phone}` : ""}
              </p>
              {booking.vehicle && (
                <p className="text-navy-800">
                  Vehicle: <strong>{booking.vehicle.model}</strong> ({booking.vehicle.registrationNo})
                </p>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <a
              href={`/api/bookings/pdf?referenceId=${encodeURIComponent(booking.referenceId)}&phone=${encodeURIComponent(phone.replace(/\D/g, "").slice(-10))}&type=QUOTATION`}
              className="btn-navy py-2.5 text-xs"
            >
              <FileDown className="h-4 w-4" /> Download Quotation PDF
            </a>
          </div>

          {booking.status !== "CANCELLED" &&
            booking.status !== "COMPLETED" &&
            !booking.cancellationRequested && (
              <form onSubmit={handleCancelRequest} className="space-y-3 border-t border-ivory-border pt-5">
                <p className="flex items-center gap-1.5 text-sm font-bold text-rose-700">
                  <XCircle className="h-4 w-4" /> Request Cancellation
                </p>
                <textarea
                  required
                  rows={2}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Share reason for cancellation..."
                  className="input-royal text-sm"
                />
                <button
                  type="submit"
                  disabled={cancelSubmitting}
                  className="rounded-full border border-rose-300 bg-rose-50 px-5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  {cancelSubmitting ? "Submitting..." : "Submit Cancellation Request"}
                </button>
              </form>
            )}

          {cancelMsg && (
            <p className="flex items-center gap-2 text-sm font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> {cancelMsg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
