"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  X,
  ShieldCheck,
  Smartphone,
  CreditCard,
  Building2,
  CheckCircle2,
  Download,
  MessageCircle,
  Tag,
  Lock,
  Clock,
  ArrowLeft,
  Loader2,
  QrCode,
  Wallet,
} from "lucide-react";
import { formatINR } from "@/lib/utils";

export interface CheckoutOrder {
  serviceType: "CAB" | "FLIGHT" | "TRAIN" | "BUS" | "HOTEL" | "TOUR" | "CUSTOM_TRIP";
  cabTripType?: "AIRPORT" | "LOCAL" | "ONE_WAY" | "ROUND_TRIP" | "ALL_INDIA";
  vehicleCategoryId?: string;
  packageId?: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  pickupLocation?: string;
  dropLocation?: string;
  pickupDate?: string;
  pickupTime?: string;
  returnDate?: string;
  passengers: number;
  subtotalAmount: number;
  gstRate?: number;
  lineItems: Array<{ label: string; amount: number }>;
  note?: string;
  metadata?: Record<string, unknown>;
}

interface ReceiptData {
  booking: {
    referenceId: string;
    serviceType: string;
    status: string;
    paymentStatus: string;
    subtotalAmount: number;
    discountAmount: number;
    gstRate: number;
    gstAmount: number;
    totalAmount: number;
    paidAmount: number;
    balanceAmount: number;
  };
  paymentRef: string | null;
  paymentMethod: string;
  persisted?: boolean;
  whatsappUrl: string;
  pdfInvoiceUrl: string;
  pdfReceiptUrl: string;
}

const DEMO_COUPONS: Record<string, { type: "PERCENT" | "FLAT"; value: number; min: number; max?: number; label: string }> = {
  WELCOME10: { type: "PERCENT", value: 10, min: 1500, max: 1000, label: "10% off (up to ₹1,000)" },
  JAIPUR500: { type: "FLAT", value: 500, min: 3000, label: "Flat ₹500 off above ₹3,000" },
};

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const HAS_RAZORPAY_KEY = Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID);

const UPI_APPS = [
  { id: "gpay", name: "Google Pay", suffix: "@okaxis" },
  { id: "phonepe", name: "PhonePe", suffix: "@ybl" },
  { id: "paytm", name: "Paytm", suffix: "@paytm" },
  { id: "bhim", name: "BHIM UPI", suffix: "@upi" },
];

const BANKS = ["State Bank of India (SBI)", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank", "Punjab National Bank"];

// Clean deterministic decorative QR-like SVG for DEMO UPI visualization (not a live bank mandate)
function DemoUpiQr({ amount }: { amount: number }) {
  const cells: Array<{ x: number; y: number }> = [];
  const size = 21;
  const seed = Math.round(amount) + 17;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTL = x < 7 && y < 7;
      const inTR = x >= size - 7 && y < 7;
      const inBL = x < 7 && y >= size - 7;
      if (inTL || inTR || inBL) {
        const lx = inTR ? x - (size - 7) : x;
        const ly = inBL ? y - (size - 7) : y;
        const border = lx === 0 || lx === 6 || ly === 0 || ly === 6;
        const center = lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4;
        if (border || center) cells.push({ x, y });
      } else {
        const hash = ((x * 37 + y * 91 + seed) * 17) % 11;
        if (hash < 5) cells.push({ x, y });
      }
    }
  }
  return (
    <svg viewBox="0 0 21 21" className="h-36 w-36 rounded-xl border border-ivory-border bg-white p-2 shadow-sm" aria-label="Demo UPI QR Code">
      {cells.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width="0.92" height="0.92" rx="0.12" fill="#091326" />
      ))}
    </svg>
  );
}

export function CheckoutModal({
  order,
  onClose,
}: {
  order: CheckoutOrder | null;
  onClose: () => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string>("");
  const [couponMsg, setCouponMsg] = useState("");

  const [payPlan, setPayPlan] = useState<"FULL" | "ADVANCE" | "PAY_LATER">("ADVANCE");
  const [method, setMethod] = useState<"UPI" | "CARD" | "NETBANKING">("UPI");
  const [upiMode, setUpiMode] = useState<"ID" | "QR">("UPI" === "UPI" ? "QR" : "ID");
  const [upiId, setUpiId] = useState("rahul.verma@okaxis");
  const [cardNo, setCardNo] = useState("4532 •••• •••• 4242");
  const [cardExp, setCardExp] = useState("08/29");
  const [cardCvv, setCardCvv] = useState("123");
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);

  const [processing, setProcessing] = useState(false);
  const [err, setErr] = useState("");
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && order && !processing) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [order, processing, onClose]);

  const gstRate = order?.gstRate ?? 5;

  const totals = useMemo(() => {
    if (!order) return { subtotal: 0, discount: 0, gst: 0, total: 0, advance: 0, payNow: 0 };
    const subtotal = order.subtotalAmount;
    let discount = 0;
    const rule = appliedCoupon ? DEMO_COUPONS[appliedCoupon] : null;
    if (rule && subtotal >= rule.min) {
      const raw = rule.type === "PERCENT" ? (subtotal * rule.value) / 100 : rule.value;
      discount = Math.round(Math.min(rule.max ? Math.min(raw, rule.max) : raw, subtotal) * 100) / 100;
    }
    const afterDisc = Math.max(0, subtotal - discount);
    const gst = Math.round(((afterDisc * gstRate) / 100) * 100) / 100;
    const total = Math.round((afterDisc + gst) * 100) / 100;
    const advance = Math.round(total * 0.25);
    const payNow = payPlan === "PAY_LATER" ? 0 : payPlan === "FULL" ? total : advance;
    return { subtotal, discount, gst, total, advance, payNow };
  }, [order, appliedCoupon, gstRate, payPlan]);

  if (!order || !mounted) return null;

  function applyCoupon(codeOverride?: string) {
    const code = (codeOverride ?? couponInput).trim().toUpperCase();
    if (!code) return;
    const rule = DEMO_COUPONS[code];
    if (!rule) {
      setAppliedCoupon("");
      setCouponMsg("Invalid coupon. Try WELCOME10 or JAIPUR500.");
      return;
    }
    if (order && order.subtotalAmount < rule.min) {
      setAppliedCoupon("");
      setCouponMsg(`Minimum booking ₹${rule.min} required for ${code}.`);
      return;
    }
    setCouponInput(code);
    setAppliedCoupon(code);
    setCouponMsg(`Applied ${code}: ${rule.label}`);
  }

  function handleContinueToPayment(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (name.trim().length < 2) return setErr("Enter guest full name.");
    const digits = phone.replace(/\D/g, "").slice(-10);
    if (!/^[6-9]\d{9}$/.test(digits)) return setErr("Enter a valid 10-digit Indian mobile number.");
    setStep(2);
  }

  async function handleRazorpayCheckout() {
    if (!order) return;
    setErr("");
    setProcessing(true);
    try {
      const okScript = await loadRazorpayScript();
      if (!okScript) throw new Error("Unable to load Razorpay Checkout script. Check internet connection.");

      const orderRes = await fetch("/api/payments/guest-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType: order.serviceType,
          cabTripType: order.cabTripType,
          vehicleCategoryId: order.vehicleCategoryId,
          packageId: order.packageId,
          customerName: name.trim(),
          customerPhone: phone.replace(/\D/g, "").slice(-10),
          customerEmail: email.trim() || undefined,
          pickupLocation: order.pickupLocation || "Jaipur",
          dropLocation: order.dropLocation || undefined,
          pickupDate: order.pickupDate || new Date().toISOString().slice(0, 10),
          pickupTime: order.pickupTime || undefined,
          passengers: order.passengers,
          subtotalAmount: order.subtotalAmount,
          gstRate,
          couponCode: appliedCoupon || undefined,
          payPlan: payPlan === "FULL" ? "FULL" : "ADVANCE",
          metadata: order.metadata,
          title: order.title,
        }),
      });
      const orderJson = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderJson.error || "Unable to initiate Razorpay order.");

      const RazorpayCtor = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
      const rzp = new RazorpayCtor({
        key: orderJson.keyId,
        amount: orderJson.amount,
        currency: orderJson.currency,
        name: "Razzpurohit Tours & Travels",
        description: order.title.slice(0, 100),
        order_id: orderJson.orderId,
        prefill: {
          name: name.trim(),
          email: email.trim() || undefined,
          contact: phone.replace(/\D/g, "").slice(-10),
        },
        notes: {
          referenceId: orderJson.referenceId,
        },
        theme: { color: "#0b192c" },
        modal: {
          ondismiss: () => setProcessing(false),
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/payments/guest-verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                referenceId: orderJson.referenceId,
                customerName: name.trim(),
                customerPhone: phone.replace(/\D/g, "").slice(-10),
                serviceType: order.serviceType,
                title: order.title,
                amountPaid: orderJson.totals.amountToPay,
                totalAmount: orderJson.totals.totalAmount,
                gstAmount: orderJson.totals.gstAmount,
                discountAmount: orderJson.totals.discountAmount,
              }),
            });
            const verifyJson = await verifyRes.json();
            if (!verifyRes.ok) throw new Error(verifyJson.error || "Razorpay payment verification failed.");
            setReceipt(verifyJson);
            setStep(3);
          } catch (vErr) {
            setErr(vErr instanceof Error ? vErr.message : "Payment verification failed.");
          } finally {
            setProcessing(false);
          }
        },
      });
      rzp.open();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Unable to start Razorpay checkout.");
      setProcessing(false);
    }
  }

  async function handleConfirmPayment() {
    if (!order) return;
    setErr("");
    if (payPlan !== "PAY_LATER" && method === "UPI" && upiMode === "ID" && !upiId.includes("@")) {
      return setErr("Enter a valid UPI ID like name@okaxis or name@ybl.");
    }
    setProcessing(true);
    try {
      await new Promise((r) => setTimeout(r, 900));
      const detail =
        payPlan === "PAY_LATER"
          ? "Pay Later"
          : method === "UPI"
          ? upiMode === "QR"
            ? "UPI QR Scan"
            : upiId
          : method === "CARD"
          ? `Card ${cardNo.slice(-4)}`
          : selectedBank;

      const res = await fetch("/api/bookings/demo-pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType: order.serviceType,
          cabTripType: order.cabTripType,
          vehicleCategoryId: order.vehicleCategoryId,
          packageId: order.packageId,
          customerName: name.trim(),
          customerPhone: phone.replace(/\D/g, "").slice(-10),
          customerEmail: email.trim() || undefined,
          pickupLocation: order.pickupLocation,
          dropLocation: order.dropLocation,
          pickupDate: order.pickupDate,
          pickupTime: order.pickupTime,
          returnDate: order.returnDate,
          passengers: order.passengers,
          specialRequests: specialRequests.trim() || undefined,
          subtotalAmount: order.subtotalAmount,
          gstRate,
          couponCode: appliedCoupon || undefined,
          payPlan,
          paymentMethod: payPlan === "PAY_LATER" ? "PAY_LATER" : method,
          paymentDetail: detail,
          metadata: order.metadata,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to complete checkout.");
      setReceipt(json);
      setStep(3);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Payment error occurred.");
    } finally {
      setProcessing(false);
    }
  }

  async function downloadPdf(docType: "INVOICE" | "RECEIPT") {
    if (!receipt || !order) return;
    const serverUrl = docType === "INVOICE" ? receipt.pdfInvoiceUrl : receipt.pdfReceiptUrl;
    if (serverUrl) {
      window.open(serverUrl, "_blank");
      return;
    }
    // Client-side jsPDF fallback for stateless demo preview hosts (e.g. Vercel without MySQL)
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    doc.setFillColor(9, 19, 38);
    doc.rect(0, 0, 210, 34, "F");
    doc.setTextColor(223, 188, 84);
    doc.setFontSize(18);
    doc.text("Razzpurohit Tours & Travels", 14, 15);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(`DEMO ${docType} | Jaipur, Rajasthan | +91 9079053287`, 14, 24);
    doc.setTextColor(20, 25, 40);
    doc.setFontSize(11);
    let y = 48;
    const rows = [
      ["Booking Reference", receipt.booking.referenceId],
      ["Payment Reference", receipt.paymentRef || "Pay Later"],
      ["Guest Name", `${name} (${phone})`],
      ["Service", order.title],
      ["Details", order.subtitle],
      ["Payment Method", receipt.paymentMethod],
      ["Subtotal", `INR ${receipt.booking.subtotalAmount}`],
      ["Discount", `INR ${receipt.booking.discountAmount}`],
      [`GST (${receipt.booking.gstRate}%)`, `INR ${receipt.booking.gstAmount}`],
      ["Total Amount", `INR ${receipt.booking.totalAmount}`],
      ["Paid Now", `INR ${receipt.booking.paidAmount}`],
      ["Balance Due", `INR ${receipt.booking.balanceAmount}`],
    ];
    for (const [k, v] of rows) {
      doc.setFont("helvetica", "bold");
      doc.text(`${k}:`, 14, y);
      doc.setFont("helvetica", "normal");
      doc.text(String(v).slice(0, 75), 68, y);
      y += 9;
    }
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.text("Demo preview receipt — no real money charged.", 14, y + 8);
    doc.save(`${docType}-${receipt.booking.referenceId}.pdf`);
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Checkout for ${order.title}`}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-navy-950/75 p-3 backdrop-blur-sm sm:p-5"
    >
      <div className="relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-gold-400/35 bg-ivory shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-navy-800 bg-navy-950 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            {step === 2 && !processing && (
              <button type="button" onClick={() => setStep(1)} className="rounded-lg p-1 text-gold-300 hover:bg-white/10">
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-300">
                <Lock className="h-3.5 w-3.5" /> Secure Checkout
                <span className="rounded-full bg-gold-500/20 px-2 py-0.5 text-[10px] text-gold-200">DEMO MODE</span>
              </p>
              <h2 className="font-display text-lg font-bold leading-tight">{order.title}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="rounded-full p-1.5 text-ivory-warm/70 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-6 border-b border-ivory-border bg-white px-4 py-2.5 text-xs font-bold">
          {[
            { n: 1, label: "1. Traveller Details" },
            { n: 2, label: "2. Payment (UPI / Card)" },
            { n: 3, label: "3. Booking Confirmed" },
          ].map((s) => (
            <span
              key={s.n}
              className={`flex items-center gap-1.5 ${
                step === s.n ? "text-navy-950" : step > s.n ? "text-emerald-700" : "text-navy-300"
              }`}
            >
              {step > s.n ? <CheckCircle2 className="h-4 w-4" /> : null}
              {s.label}
            </span>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {err && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
              {err}
            </div>
          )}

          {step === 3 && receipt ? (
            <div className="mx-auto max-w-xl space-y-5 py-4 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  {receipt.booking.paidAmount > 0 ? "Payment Verified (Demo) • Confirmed" : "Booking Reserved"}
                </p>
                <h3 className="mt-1 font-display text-3xl font-bold text-navy-950">Thank You, {name}!</h3>
                <p className="mt-1 text-sm text-navy-600">
                  Your booking is saved in the database. Keep this Reference ID handy.
                </p>
              </div>

              <div className="card-royal space-y-2.5 p-5 text-left text-sm">
                <div className="flex justify-between">
                  <span className="text-navy-500">Booking Reference</span>
                  <span className="font-mono font-bold text-navy-950">{receipt.booking.referenceId}</span>
                </div>
                {receipt.paymentRef && (
                  <div className="flex justify-between">
                    <span className="text-navy-500">Payment Reference</span>
                    <span className="font-mono text-xs font-semibold text-emerald-700">{receipt.paymentRef}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-navy-500">Item</span>
                  <span className="font-semibold text-navy-900">{order.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-navy-500">Payment Method</span>
                  <span className="font-semibold text-navy-900">{receipt.paymentMethod}</span>
                </div>
                <hr className="border-ivory-border" />
                <div className="flex justify-between">
                  <span className="text-navy-500">Total Amount (incl. GST)</span>
                  <span className="font-bold text-navy-950">{formatINR(receipt.booking.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Paid Now</span>
                  <span className="font-bold">{formatINR(receipt.booking.paidAmount)}</span>
                </div>
                {receipt.booking.balanceAmount > 0 && (
                  <div className="flex justify-between text-amber-700">
                    <span>Balance Due at Check-in / Pickup</span>
                    <span className="font-bold">{formatINR(receipt.booking.balanceAmount)}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => downloadPdf("INVOICE")} className="btn-navy text-xs">
                  <Download className="h-4 w-4" /> Download Invoice (PDF)
                </button>
                {receipt.booking.paidAmount > 0 && (
                  <button type="button" onClick={() => downloadPdf("RECEIPT")} className="btn-gold text-xs">
                    <Download className="h-4 w-4" /> Download Receipt (PDF)
                  </button>
                )}
                <a
                  href={receipt.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" /> Share on WhatsApp
                </a>
                <Link href="/track" onClick={onClose} className="rounded-full border border-navy-300 px-5 py-2.5 text-xs font-bold text-navy-800 hover:bg-white">
                  Track Booking
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left Main Form */}
              <div className="lg:col-span-7">
                {step === 1 ? (
                  <form id="checkout-step-1" onSubmit={handleContinueToPayment} className="card-royal space-y-4 p-5">
                    <h3 className="font-display text-xl font-bold text-navy-950">Guest / Traveller Information</h3>
                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="label-royal">Full Name *</label>
                        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Rahul Agarwal" className="input-royal" />
                      </div>
                      <div>
                        <label className="label-royal">Mobile Number *</label>
                        <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit WhatsApp number" className="input-royal" />
                      </div>
                    </div>
                    <div>
                      <label className="label-royal">Email (for PDF invoice & confirmation)</label>
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input-royal" />
                    </div>
                    <div>
                      <label className="label-royal">Special Requests (optional)</label>
                      <textarea rows={2} value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} placeholder="Early check-in, senior citizen seating, baby seat, flight number..." className="input-royal" />
                    </div>

                    {/* Coupon Box */}
                    <div className="rounded-2xl border border-gold-300/60 bg-gold-50/70 p-4">
                      <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-800">
                        <Tag className="h-3.5 w-3.5 text-gold-600" /> Apply Promo Coupon
                      </label>
                      <div className="flex gap-2">
                        <input
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          placeholder="WELCOME10 or JAIPUR500"
                          className="input-royal bg-white font-mono uppercase"
                        />
                        <button type="button" onClick={() => applyCoupon()} className="btn-navy shrink-0 px-4 text-xs">
                          Apply
                        </button>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {Object.entries(DEMO_COUPONS).map(([code, r]) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => applyCoupon(code)}
                            className="rounded-lg border border-dashed border-gold-500 bg-white px-2.5 py-1 text-[11px] font-bold text-navy-900 hover:bg-gold-100"
                          >
                            {code} • {r.label}
                          </button>
                        ))}
                      </div>
                      {couponMsg && <p className="mt-2 text-xs font-semibold text-emerald-700">{couponMsg}</p>}
                    </div>

                    <button type="submit" className="btn-gold w-full py-3.5 text-sm">
                      Continue to Payment ({formatINR(totals.total)})
                    </button>
                  </form>
                ) : (
                  <div className="card-royal space-y-5 p-5">
                    <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
                      <strong>Demo Checkout Mode:</strong> Simulated payment flow for preview & testing — no real money will be deducted.
                    </div>

                    {/* Payment Plan */}
                    <div>
                      <p className="label-royal">Choose Payment Option</p>
                      <div className="grid gap-2 sm:grid-cols-3">
                        {[
                          { id: "ADVANCE" as const, title: "Pay 25% Advance", amt: formatINR(totals.advance), sub: "Reserve now" },
                          { id: "FULL" as const, title: "Pay Full Amount", amt: formatINR(totals.total), sub: "Zero balance due" },
                          { id: "PAY_LATER" as const, title: "Pay Later / Call", amt: "₹0 now", sub: "Pay at pickup" },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setPayPlan(opt.id)}
                            className={`rounded-xl border p-3 text-left transition ${
                              payPlan === opt.id
                                ? "border-navy-900 bg-navy-900 text-white shadow"
                                : "border-ivory-border bg-white text-navy-900 hover:border-gold-400"
                            }`}
                          >
                            <p className="text-xs font-bold">{opt.title}</p>
                            <p className={`mt-1 font-display text-lg font-bold ${payPlan === opt.id ? "text-gold-300" : "text-navy-950"}`}>
                              {opt.amt}
                            </p>
                            <p className={`text-[10px] ${payPlan === opt.id ? "text-white/75" : "text-navy-500"}`}>{opt.sub}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {payPlan !== "PAY_LATER" && (
                      <>
                        {/* Method Selector */}
                        <div className="grid grid-cols-3 gap-2 rounded-xl bg-ivory-warm p-1 text-xs font-bold">
                          {[
                            { id: "UPI" as const, label: "UPI / QR", icon: Smartphone },
                            { id: "CARD" as const, label: "Card", icon: CreditCard },
                            { id: "NETBANKING" as const, label: "Net Banking", icon: Building2 },
                          ].map((m) => {
                            const Icon = m.icon;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setMethod(m.id)}
                                className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 transition ${
                                  method === m.id ? "bg-white text-navy-950 shadow-sm" : "text-navy-600"
                                }`}
                              >
                                <Icon className="h-4 w-4 text-gold-600" /> {m.label}
                              </button>
                            );
                          })}
                        </div>

                        {method === "UPI" && (
                          <div className="space-y-4 rounded-2xl border border-ivory-border bg-white p-4">
                            <div className="flex gap-2 text-xs font-bold">
                              <button
                                type="button"
                                onClick={() => setUpiMode("QR")}
                                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${upiMode === "QR" ? "bg-navy-900 text-gold-200" : "bg-ivory-warm text-navy-700"}`}
                              >
                                <QrCode className="h-3.5 w-3.5" /> Scan UPI QR
                              </button>
                              <button
                                type="button"
                                onClick={() => setUpiMode("ID")}
                                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${upiMode === "ID" ? "bg-navy-900 text-gold-200" : "bg-ivory-warm text-navy-700"}`}
                              >
                                <Wallet className="h-3.5 w-3.5" /> Enter UPI ID
                              </button>
                            </div>

                            {upiMode === "QR" ? (
                              <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
                                <DemoUpiQr amount={totals.payNow} />
                                <div className="space-y-1.5">
                                  <p className="text-sm font-bold text-navy-950">Scan with any UPI App</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {UPI_APPS.map((a) => (
                                      <span key={a.id} className="rounded-full bg-navy-50 px-2.5 py-1 text-[11px] font-semibold text-navy-800">
                                        {a.name}
                                      </span>
                                    ))}
                                  </div>
                                  <p className="flex items-center gap-1 text-[11px] text-emerald-700">
                                    <Clock className="h-3.5 w-3.5" /> Demo QR valid for 05:00 mins • UPI ID: <strong>razzpurohit.demo@upi</strong>
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-2.5">
                                <label className="label-royal">Your UPI ID (VPA)</label>
                                <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="yourname@okaxis" className="input-royal" />
                                <div className="flex flex-wrap gap-2">
                                  {UPI_APPS.map((a) => (
                                    <button
                                      key={a.id}
                                      type="button"
                                      onClick={() => setUpiId(`demo.guest${a.suffix}`)}
                                      className="rounded-lg border border-ivory-border px-2.5 py-1 text-[11px] font-semibold text-navy-700 hover:bg-ivory-warm"
                                    >
                                      {a.name}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {method === "CARD" && (
                          <div className="space-y-3 rounded-2xl border border-ivory-border bg-white p-4">
                            <div>
                              <label className="label-royal">Card Number (Demo Masked)</label>
                              <input value={cardNo} onChange={(e) => setCardNo(e.target.value)} className="input-royal font-mono" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="label-royal">Expiry (MM/YY)</label>
                                <input value={cardExp} onChange={(e) => setCardExp(e.target.value)} className="input-royal font-mono" />
                              </div>
                              <div>
                                <label className="label-royal">CVV</label>
                                <input value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} maxLength={4} className="input-royal font-mono" />
                              </div>
                            </div>
                          </div>
                        )}

                        {method === "NETBANKING" && (
                          <div className="space-y-2 rounded-2xl border border-ivory-border bg-white p-4">
                            <p className="label-royal">Select Your Bank</p>
                            <div className="grid gap-2 sm:grid-cols-2">
                              {BANKS.map((bank) => (
                                <button
                                  key={bank}
                                  type="button"
                                  onClick={() => setSelectedBank(bank)}
                                  className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                                    selectedBank === bank ? "border-navy-900 bg-navy-900 text-gold-200" : "border-ivory-border hover:bg-ivory-warm"
                                  }`}
                                >
                                  {bank}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {HAS_RAZORPAY_KEY && payPlan !== "PAY_LATER" ? (
                      <div className="space-y-2.5">
                        <button
                          type="button"
                          disabled={processing}
                          onClick={handleRazorpayCheckout}
                          className="btn-gold w-full py-3.5 text-sm shadow-lg"
                        >
                          {processing ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" /> Opening Razorpay Checkout...
                            </>
                          ) : (
                            `Pay ${formatINR(totals.payNow)} with Razorpay (UPI / Card / NetBanking)`
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={processing}
                          onClick={handleConfirmPayment}
                          className="w-full rounded-full border border-navy-200 bg-white px-4 py-2 text-xs font-semibold text-navy-700 hover:bg-ivory-warm"
                        >
                          Or simulate instant test confirmation ({method})
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={processing}
                        onClick={handleConfirmPayment}
                        className="btn-gold w-full py-3.5 text-sm"
                      >
                        {processing ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" /> Confirming Securely...
                          </>
                        ) : payPlan === "PAY_LATER" ? (
                          "Confirm Booking (Pay Later)"
                        ) : (
                          `Pay ${formatINR(totals.payNow)} via ${method} (Demo)`
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Right Fare Summary Sidebar */}
              <div className="lg:col-span-5">
                <div className="card-royal sticky top-2 space-y-4 p-5">
                  {order.imageUrl && (
                    <img src={order.imageUrl} alt={order.title} className="h-32 w-full rounded-xl object-cover" />
                  )}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gold-700">{order.serviceType}</p>
                    <h4 className="font-display text-lg font-bold text-navy-950">{order.title}</h4>
                    <p className="text-xs text-navy-600">{order.subtitle}</p>
                  </div>
                  <div className="space-y-2 border-t border-ivory-border pt-3 text-sm">
                    {order.lineItems.map((li, i) => (
                      <div key={i} className="flex justify-between text-navy-700">
                        <span>{li.label}</span>
                        <span className="font-semibold">{formatINR(li.amount)}</span>
                      </div>
                    ))}
                    {totals.discount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Coupon ({appliedCoupon})</span>
                        <span className="font-semibold">−{formatINR(totals.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-navy-600">
                      <span>Taxes & GST ({gstRate}%)</span>
                      <span className="font-semibold">{formatINR(totals.gst)}</span>
                    </div>
                    <hr className="border-ivory-border" />
                    <div className="flex justify-between text-base font-bold text-navy-950">
                      <span>Total Payable</span>
                      <span className="font-display text-xl">{formatINR(totals.total)}</span>
                    </div>
                    {step === 2 && (
                      <div className="flex justify-between rounded-lg bg-gold-50 px-3 py-2 text-xs font-bold text-navy-900">
                        <span>Due Now ({payPlan === "FULL" ? "Full" : payPlan === "ADVANCE" ? "25% Adv." : "Pay Later"})</span>
                        <span>{formatINR(totals.payNow)}</span>
                      </div>
                    )}
                  </div>
                  {order.note && <p className="text-[11px] text-navy-500">{order.note}</p>}
                  <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                    <ShieldCheck className="h-4 w-4 shrink-0" /> Instant Confirmation • GST Invoice PDF • 24×7 Support
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
