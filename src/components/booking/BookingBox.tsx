"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  Plane,
  TrainFront,
  Bus,
  Building2,
  Compass,
  CheckCircle2,
  MessageCircle,
  Phone,
  AlertCircle,
  Calculator,
  Info,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { t } from "@/lib/i18n";
import { buildWhatsAppUrl, formatINR } from "@/lib/utils";
import type { FareEstimateResult } from "@/lib/fare";

export interface VehicleCategoryOption {
  id: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  seatingLabel: string;
  ratePerKm: number | null;
  airportBaseFare: number | null;
  localPackage8h80km: number | null;
}

export interface PackageOption {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  durationDays: number;
  durationNights: number;
}

type ServiceTab = "CAB" | "FLIGHT" | "TRAIN" | "BUS" | "HOTEL" | "TOUR";

interface BookingBoxProps {
  defaultTab?: ServiceTab;
  defaultCabTripType?: "AIRPORT" | "LOCAL" | "ONE_WAY" | "ROUND_TRIP" | "ALL_INDIA";
  defaultPackageId?: string;
  defaultVehicleCategoryId?: string;
  vehicleCategories: VehicleCategoryOption[];
  packages: PackageOption[];
  phone: string;
  whatsapp: string;
  googleMapsEnabled?: boolean;
  compact?: boolean;
}

interface BookingSuccess {
  referenceId: string;
  whatsappUrl: string;
  message: string;
  fareEstimate?: FareEstimateResult | null;
}

declare global {
  interface Window {
    google?: {
      maps?: {
        places?: {
          Autocomplete: new (
            input: HTMLInputElement,
            opts?: Record<string, unknown>
          ) => {
            addListener: (event: string, cb: () => void) => void;
            getPlace: () => { formatted_address?: string; name?: string };
          };
        };
        DistanceMatrixService?: new () => {
          getDistanceMatrix: (
            req: Record<string, unknown>,
            cb: (
              res: { rows?: Array<{ elements?: Array<{ distance?: { value?: number }; status?: string }> }> } | null,
              status: string
            ) => void
          ) => void;
        };
      };
    };
  }
}

export function BookingBox({
  defaultTab = "CAB",
  defaultCabTripType = "ONE_WAY",
  defaultPackageId = "",
  defaultVehicleCategoryId = "",
  vehicleCategories,
  packages,
  phone,
  whatsapp,
  googleMapsEnabled = false,
}: BookingBoxProps) {
  const { locale } = useLanguage();
  const dict = t(locale);

  const [tab, setTab] = useState<ServiceTab>(defaultTab);
  const [cabTripType, setCabTripType] = useState(defaultCabTripType);
  const [vehicleCategoryId, setVehicleCategoryId] = useState(
    defaultVehicleCategoryId || vehicleCategories[0]?.id || ""
  );
  const [packageId, setPackageId] = useState(defaultPackageId || packages[0]?.id || "");
  const [pickupLocation, setPickupLocation] = useState("");
  const [dropLocation, setDropLocation] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("09:00");
  const [returnDate, setReturnDate] = useState("");
  const [passengers, setPassengers] = useState(2);
  const [estimatedKm, setEstimatedKm] = useState("");
  const [couponCode, setCouponCode] = useState("");

  // Service-specific enquiry metadata
  const [travelClass, setTravelClass] = useState("Economy");
  const [hotelCategory, setHotelCategory] = useState("3-Star / Standard");
  const [rooms, setRooms] = useState(1);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [estimate, setEstimate] = useState<FareEstimateResult | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<BookingSuccess | null>(null);

  const pickupInputRef = useRef<HTMLInputElement>(null);
  const dropInputRef = useRef<HTMLInputElement>(null);

  // Load Google Places Autocomplete ONLY if API key is configured
  useEffect(() => {
    if (!googleMapsEnabled || !process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) return;
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    const existing = document.getElementById("rpt-gmaps-script");

    const initPlaces = () => {
      if (!window.google?.maps?.places) return;
      if (pickupInputRef.current) {
        const ac1 = new window.google.maps.places.Autocomplete(pickupInputRef.current, {
          componentRestrictions: { country: "in" },
        });
        ac1.addListener("place_changed", () => {
          const p = ac1.getPlace();
          setPickupLocation(p.formatted_address || p.name || "");
        });
      }
      if (dropInputRef.current) {
        const ac2 = new window.google.maps.places.Autocomplete(dropInputRef.current, {
          componentRestrictions: { country: "in" },
        });
        ac2.addListener("place_changed", () => {
          const p = ac2.getPlace();
          setDropLocation(p.formatted_address || p.name || "");
        });
      }
    };

    if (existing) {
      initPlaces();
      return;
    }
    const script = document.createElement("script");
    script.id = "rpt-gmaps-script";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places`;
    script.async = true;
    script.onload = initPlaces;
    document.head.appendChild(script);
  }, [googleMapsEnabled, tab]);

  // Compute Google Distance Matrix automatically when both addresses exist and Maps is enabled
  function calculateMapsDistance() {
    if (!window.google?.maps?.DistanceMatrixService || !pickupLocation || !dropLocation) return;
    const svc = new window.google.maps.DistanceMatrixService();
    svc.getDistanceMatrix(
      {
        origins: [pickupLocation],
        destinations: [dropLocation],
        travelMode: "DRIVING",
      },
      (res, status) => {
        if (status !== "OK" || !res) return;
        const meters = res.rows?.[0]?.elements?.[0]?.distance?.value;
        if (meters && meters > 0) {
          setEstimatedKm(String(Math.round(meters / 1000)));
        }
      }
    );
  }

  async function fetchEstimate() {
    if (tab !== "CAB" || !vehicleCategoryId) return;
    setEstimating(true);
    setEstimate(null);
    try {
      const days =
        pickupDate && returnDate
          ? Math.max(
              1,
              Math.ceil((new Date(returnDate).getTime() - new Date(pickupDate).getTime()) / 86400000) + 1
            )
          : 1;
      const res = await fetch("/api/fare-estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleCategoryId,
          cabTripType,
          distanceKm: estimatedKm ? Number(estimatedKm) : undefined,
          days,
          pickupTime,
          couponCode: couponCode || undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setEstimate(data.estimate);
      }
    } finally {
      setEstimating(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const metadata: Record<string, unknown> = {};
      if (tab === "FLIGHT" || tab === "TRAIN" || tab === "BUS") metadata.travelClass = travelClass;
      if (tab === "HOTEL") {
        metadata.hotelCategory = hotelCategory;
        metadata.rooms = rooms;
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType: tab,
          cabTripType: tab === "CAB" ? cabTripType : null,
          vehicleCategoryId: tab === "CAB" ? vehicleCategoryId || null : null,
          packageId: tab === "TOUR" ? packageId || null : null,
          customerName,
          customerPhone,
          customerEmail,
          pickupLocation,
          dropLocation,
          pickupDate,
          pickupTime,
          returnDate,
          passengers,
          estimatedKm: estimatedKm ? Number(estimatedKm) : undefined,
          couponCode,
          specialRequests,
          metadata,
          website,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Please check the form fields and try again.");
      }

      const waUrl =
        data.whatsappUrl ||
        buildWhatsAppUrl(
          whatsapp,
          `Hello Razzpurohit Tours & Travels, I submitted a ${tab} enquiry.\nRef ID: ${data.booking.referenceId}\nName: ${customerName}\nPhone: ${customerPhone}`
        );

      setSuccess({
        referenceId: data.booking.referenceId,
        whatsappUrl: waUrl,
        message: data.message || "Your request has been saved securely.",
        fareEstimate: data.fareEstimate ?? null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit booking right now.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setSuccess(null);
    setError("");
    setEstimate(null);
  }

  const tabs: Array<{ id: ServiceTab; icon: React.ReactNode; label: string }> = [
    { id: "CAB", icon: <Car className="h-4 w-4" />, label: dict.tabs.CAB },
    { id: "TOUR", icon: <Compass className="h-4 w-4" />, label: dict.tabs.TOUR },
    { id: "FLIGHT", icon: <Plane className="h-4 w-4" />, label: dict.tabs.FLIGHT },
    { id: "TRAIN", icon: <TrainFront className="h-4 w-4" />, label: dict.tabs.TRAIN },
    { id: "BUS", icon: <Bus className="h-4 w-4" />, label: dict.tabs.BUS },
    { id: "HOTEL", icon: <Building2 className="h-4 w-4" />, label: dict.tabs.HOTEL },
  ];

  return (
    <div className="overflow-hidden rounded-3xl border border-gold-400/35 bg-white shadow-royal">
      {/* Tabs Header */}
      <div className="flex overflow-x-auto border-b border-ivory-border bg-navy-950 p-2 sm:p-2.5">
        <div className="flex w-full min-w-max gap-1.5 sm:grid sm:grid-cols-6">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setError("");
                  setSuccess(null);
                  setEstimate(null);
                }}
                className={`relative flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "bg-gold-gradient text-navy-950 shadow"
                    : "text-ivory-warm/80 hover:bg-navy-800 hover:text-gold-200"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-7">
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mx-auto max-w-xl py-4 text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-navy-950">
                Enquiry Saved Successfully!
              </h3>
              <p className="mt-1.5 text-sm text-navy-600">{success.message}</p>

              <div className="mt-5 rounded-2xl border border-gold-300 bg-gold-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-800">
                  Your Booking Reference ID
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-navy-950">
                  {success.referenceId}
                </p>
                {success.fareEstimate?.mode === "ESTIMATED" ? (
                  <p className="mt-2 text-xs text-navy-700">
                    Estimated fare: <strong>{formatINR(success.fareEstimate.totalEstimated)}</strong>{" "}
                    (toll, parking & permits extra at actuals).
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-navy-700">
                    Status: <strong>Quote Pending</strong> — our team will confirm the best transparent rate.
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <a
                  href={success.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  Continue on WhatsApp
                </a>
                <a href={`tel:${phone}`} className="btn-navy">
                  <Phone className="h-4 w-4" />
                  Call {phone}
                </a>
              </div>
              <button
                type="button"
                onClick={resetForm}
                className="mt-4 text-xs font-semibold text-navy-600 underline hover:text-navy-900"
              >
                Submit another booking enquiry
              </button>
            </motion.div>
          ) : (
            <motion.form
              key={`form-${tab}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {/* Enquiry Notice for Flight/Train/Bus/Hotel */}
              {(tab === "FLIGHT" || tab === "TRAIN" || tab === "BUS" || tab === "HOTEL") && (
                <div className="flex items-start gap-2.5 rounded-xl border border-gold-300/70 bg-gold-50 px-3.5 py-2.5 text-xs text-navy-800">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" />
                  <span>
                    <strong>Enquiry-based Desk:</strong> Share your preferred route & dates. Our Jaipur
                    travel desk verifies real availability and sends you a transparent quote before booking.
                  </span>
                </div>
              )}

              {/* Cab Trip Type Pills */}
              {tab === "CAB" && (
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["ONE_WAY", "One-Way"],
                      ["ROUND_TRIP", "Round Trip"],
                      ["AIRPORT", "Jaipur Airport"],
                      ["LOCAL", "Local Sightseeing"],
                      ["ALL_INDIA", "All India"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setCabTripType(val);
                        setEstimate(null);
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        cabTripType === val
                          ? "bg-navy-900 text-gold-200"
                          : "border border-ivory-border bg-ivory text-navy-700 hover:border-gold-400"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {tab === "TOUR" && (
                  <div className="sm:col-span-2">
                    <label className="label-royal">Select Tour Package</label>
                    <select
                      value={packageId}
                      onChange={(e) => setPackageId(e.target.value)}
                      className="input-royal"
                    >
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {locale === "hi" ? p.titleHi : p.titleEn} ({p.durationDays}D/{p.durationNights}N)
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {tab === "CAB" && (
                  <div>
                    <label className="label-royal">Vehicle Type</label>
                    <select
                      value={vehicleCategoryId}
                      onChange={(e) => {
                        setVehicleCategoryId(e.target.value);
                        setEstimate(null);
                      }}
                      className="input-royal"
                    >
                      {vehicleCategories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {locale === "hi" ? c.nameHi : c.nameEn} ({c.seatingLabel})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {tab !== "HOTEL" && (
                  <div>
                    <label className="label-royal">
                      {tab === "TOUR" ? "Starting City / Pickup" : "Pickup / From"}
                    </label>
                    <input
                      ref={pickupInputRef}
                      required={tab !== "TOUR"}
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      placeholder={
                        tab === "CAB" && cabTripType === "AIRPORT"
                          ? "Jaipur Airport / Hotel"
                          : "e.g. Jaipur"
                      }
                      className="input-royal"
                    />
                  </div>
                )}

                {tab !== "TOUR" && (
                  <div>
                    <label className="label-royal">
                      {tab === "HOTEL" ? "Destination City / Area" : "Drop / To"}
                    </label>
                    <input
                      ref={dropInputRef}
                      required
                      value={dropLocation}
                      onChange={(e) => setDropLocation(e.target.value)}
                      onBlur={() => {
                        if (tab === "CAB" && googleMapsEnabled) calculateMapsDistance();
                      }}
                      placeholder={tab === "HOTEL" ? "e.g. Udaipur" : "e.g. Khatu Shyam / Delhi"}
                      className="input-royal"
                    />
                  </div>
                )}

                <div>
                  <label className="label-royal">
                    {tab === "HOTEL" ? "Check-in Date" : "Travel Date"}
                  </label>
                  <input
                    type="date"
                    required
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="input-royal"
                  />
                </div>

                {tab === "CAB" && (
                  <div>
                    <label className="label-royal">Pickup Time</label>
                    <input
                      type="time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="input-royal"
                    />
                  </div>
                )}

                {(tab === "CAB" && cabTripType !== "ONE_WAY" && cabTripType !== "AIRPORT") ||
                tab === "HOTEL" ||
                tab === "FLIGHT" ||
                tab === "TRAIN" ? (
                  <div>
                    <label className="label-royal">
                      {tab === "HOTEL" ? "Check-out Date" : "Return Date (Optional)"}
                    </label>
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="input-royal"
                    />
                  </div>
                ) : null}

                {tab === "CAB" && cabTripType !== "AIRPORT" && cabTripType !== "LOCAL" && (
                  <div>
                    <label className="label-royal">Approx. Distance (km)</label>
                    <input
                      type="number"
                      min="1"
                      max="15000"
                      value={estimatedKm}
                      onChange={(e) => setEstimatedKm(e.target.value)}
                      placeholder="Optional one-way km"
                      className="input-royal"
                    />
                  </div>
                )}

                {(tab === "FLIGHT" || tab === "TRAIN" || tab === "BUS") && (
                  <div>
                    <label className="label-royal">Preferred Class</label>
                    <select
                      value={travelClass}
                      onChange={(e) => setTravelClass(e.target.value)}
                      className="input-royal"
                    >
                      {tab === "FLIGHT" && (
                        <>
                          <option>Economy</option>
                          <option>Premium Economy</option>
                          <option>Business</option>
                        </>
                      )}
                      {tab === "TRAIN" && (
                        <>
                          <option>Sleeper (SL)</option>
                          <option>AC 3-Tier (3A)</option>
                          <option>AC 2-Tier (2A)</option>
                          <option>AC First (1A)</option>
                          <option>Chair Car (CC)</option>
                        </>
                      )}
                      {tab === "BUS" && (
                        <>
                          <option>AC Sleeper</option>
                          <option>Volvo / Multi-Axle</option>
                          <option>AC Seater</option>
                          <option>Non-AC</option>
                        </>
                      )}
                    </select>
                  </div>
                )}

                {tab === "HOTEL" && (
                  <>
                    <div>
                      <label className="label-royal">Category</label>
                      <select
                        value={hotelCategory}
                        onChange={(e) => setHotelCategory(e.target.value)}
                        className="input-royal"
                      >
                        <option>Budget / Clean Stay</option>
                        <option>3-Star / Standard</option>
                        <option>4-Star / Boutique</option>
                        <option>5-Star / Heritage</option>
                      </select>
                    </div>
                    <div>
                      <label className="label-royal">Rooms</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={rooms}
                        onChange={(e) => setRooms(Number(e.target.value))}
                        className="input-royal"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="label-royal">Passengers</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    required
                    value={passengers}
                    onChange={(e) => setPassengers(Number(e.target.value))}
                    className="input-royal"
                  />
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid gap-4 border-t border-ivory-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="label-royal">Full Name *</label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your full name"
                    className="input-royal"
                  />
                </div>
                <div>
                  <label className="label-royal">Mobile Number *</label>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="input-royal"
                  />
                </div>
                <div>
                  <label className="label-royal">Email (Optional)</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-royal"
                  />
                </div>
                <div>
                  <label className="label-royal">Coupon Code</label>
                  <input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Optional"
                    className="input-royal uppercase"
                  />
                </div>
              </div>

              {/* Honeypot hidden from humans */}
              <div className="hidden" aria-hidden="true">
                <label>
                  Website
                  <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </label>
              </div>

              <div>
                <label className="label-royal">Special Requests (Optional)</label>
                <input
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Flight number, child seat, elderly support, extra stops..."
                  className="input-royal"
                />
              </div>

              {/* Fare Estimate Preview */}
              {tab === "CAB" && estimate && (
                <div className="rounded-2xl border border-gold-300 bg-ivory p-4 text-sm">
                  {estimate.mode === "ESTIMATED" ? (
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                      <div>
                        <p className="text-xs text-navy-500">Base Fare ({estimate.billableKm || "flat"} km)</p>
                        <p className="font-bold text-navy-900">{formatINR(estimate.baseFare)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-navy-500">Driver Allowance</p>
                        <p className="font-bold text-navy-900">
                          {estimate.driverAllowance > 0 ? formatINR(estimate.driverAllowance) : "₹0"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-navy-500">Night Charge</p>
                        <p className="font-bold text-navy-900">
                          {estimate.nightCharge > 0 ? formatINR(estimate.nightCharge) : "₹0"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-navy-500">GST ({estimate.gstRate}%)</p>
                        <p className="font-bold text-navy-900">
                          {estimate.gstAmount > 0 ? formatINR(estimate.gstAmount) : "₹0"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gold-700 font-semibold">Estimated Total</p>
                        <p className="font-display text-lg font-bold text-navy-950">
                          {formatINR(estimate.totalEstimated)}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="font-medium text-navy-800">
                      <span className="badge-gold mr-2">Get Quote</span>
                      {estimate.reason}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-navy-500">{estimate.separateChargesNote}</p>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-navy-500">
                  Toll, parking & state permits are shown separately at actuals.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {tab === "CAB" && (
                    <button
                      type="button"
                      onClick={fetchEstimate}
                      disabled={estimating}
                      className="btn-navy py-2.5 text-xs"
                    >
                      <Calculator className="h-4 w-4" />
                      {estimating ? "Checking..." : "Check Fare Estimate"}
                    </button>
                  )}
                  <button type="submit" disabled={submitting} className="btn-gold py-2.5">
                    {submitting
                      ? "Saving Enquiry..."
                      : tab === "CAB"
                      ? "Get Quote & Book"
                      : dict.submitEnquiry}
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
