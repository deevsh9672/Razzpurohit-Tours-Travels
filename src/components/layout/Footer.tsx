"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Phone, Mail, MapPin, Clock, MessageCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { BrandCrest } from "@/components/ui/RajasthaniArch";
import { buildWhatsAppUrl } from "@/lib/utils";
import type { BrandConfig } from "@/lib/settings";

export function Footer({ brand }: { brand: BrandConfig }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to subscribe");
      setStatus("success");
      setMessage("Thank you for subscribing to seasonal travel updates.");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <footer className="bg-navy-jali border-t border-gold-500/30 text-ivory-warm">
      <div className="container-royal pb-20 pt-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-3">
              <BrandCrest className="h-11 w-11" />
              <div>
                <h3 className="font-display text-lg font-bold text-gold-200">{brand.brandName}</h3>
                <p className="text-xs text-ivory-warm/75">{brand.taglineEn}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ivory-warm/80">
              {brand.taglineHi}. Trusted Jaipur-based travel partner serving families, pilgrims, and
              corporate travellers across all of India with clean vehicles and 24×7 support.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={`tel:${brand.phone}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/50 px-3.5 py-1.5 text-xs font-semibold text-gold-200 hover:bg-gold-500/15"
              >
                <Phone className="h-3.5 w-3.5" />
                {brand.phone}
              </a>
              <a
                href={buildWhatsAppUrl(brand.whatsapp, "Hello Razzpurohit Tours & Travels!")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-gold-300">
              Travel Services
            </h4>
            <ul className="space-y-2.5 text-sm text-ivory-warm/80">
              <li><Link href="/cabs" className="hover:text-gold-300">All India Taxi & Cabs</Link></li>
              <li><Link href="/cabs#airport" className="hover:text-gold-300">Jaipur Airport Pickup & Drop</Link></li>
              <li><Link href="/vehicles" className="hover:text-gold-300">Sedan, SUV & Tempo Traveller</Link></li>
              <li><Link href="/packages?category=DHARMIK_YATRA" className="hover:text-gold-300">Dharmik Yatra Packages</Link></li>
              <li><Link href="/packages" className="hover:text-gold-300">Rajasthan & All India Tours</Link></li>
              <li><Link href="/flights" className="hover:text-gold-300">Flight, Train, Bus & Hotel</Link></li>
            </ul>
          </div>

          {/* Quick Links & Legal */}
          <div>
            <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-gold-300">
              Information & Policies
            </h4>
            <ul className="space-y-2.5 text-sm text-ivory-warm/80">
              <li><Link href="/track" className="hover:text-gold-300">Track Booking</Link></li>
              <li><Link href="/custom-trip" className="hover:text-gold-300">Custom Trip Builder</Link></li>
              <li><Link href="/gallery" className="hover:text-gold-300">Photo Gallery</Link></li>
              <li><Link href="/blog" className="hover:text-gold-300">Travel Guide & Blog</Link></li>
              <li><Link href="/faq" className="hover:text-gold-300">FAQ</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-gold-300">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-gold-300">Terms & Conditions</Link></li>
              <li><Link href="/cancellation-refund" className="hover:text-gold-300">Cancellation & Refund</Link></li>
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div>
            <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-gold-300">
              Contact & Updates
            </h4>
            <ul className="space-y-3 text-sm text-ivory-warm/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{brand.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                <a href={`mailto:${brand.email}`} className="hover:text-gold-300 break-all">
                  {brand.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-gold-400" />
                <span>{brand.hours}</span>
              </li>
            </ul>

            <form onSubmit={handleSubscribe} className="mt-5">
              <label htmlFor="footer-newsletter" className="mb-1.5 block text-xs font-semibold text-gold-200">
                Newsletter Updates
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-full border border-white/20 bg-navy-900 px-3.5 py-2 text-xs text-white placeholder:text-white/40 focus:border-gold-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-gradient text-navy-950 transition hover:brightness-105 disabled:opacity-50"
                  aria-label="Subscribe to newsletter"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {status === "success" && (
                <p className="mt-2 flex items-center gap-1 text-xs text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {message}
                </p>
              )}
              {status === "error" && <p className="mt-2 text-xs text-rose-300">{message}</p>}
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-ivory-warm/65 sm:flex-row">
          <p>© {new Date().getFullYear()} {brand.brandName}. All rights reserved.</p>
          <p>
            Jaipur, Rajasthan • Toll, parking & state permits are billed separately at actuals.
          </p>
        </div>
      </div>
    </footer>
  );
}
