"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, Menu, X, ChevronDown, Globe, User, Shield, Car } from "lucide-react";
import { BrandCrest } from "@/components/ui/RajasthaniArch";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { t } from "@/lib/i18n";
import { buildWhatsAppUrl } from "@/lib/utils";

interface HeaderProps {
  phone: string;
  whatsapp: string;
  brandName: string;
}

export function Header({ phone, whatsapp, brandName }: HeaderProps) {
  const { locale, toggleLocale } = useLanguage();
  const dict = t(locale);
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const primaryLinks = [
    { href: "/", label: dict.nav.home },
    { href: "/cabs", label: dict.nav.cabs },
    { href: "/vehicles", label: dict.nav.vehicles },
    { href: "/packages", label: dict.nav.packages },
    { href: "/track", label: dict.nav.track },
  ];

  const moreLinks = [
    { href: "/flights", label: dict.nav.flight },
    { href: "/trains", label: dict.nav.train },
    { href: "/buses", label: dict.nav.bus },
    { href: "/hotels", label: dict.nav.hotel },
    { href: "/gallery", label: dict.nav.gallery },
    { href: "/blog", label: dict.nav.blog },
    { href: "/faq", label: dict.nav.faq },
    { href: "/about", label: dict.nav.about },
    { href: "/contact", label: dict.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-gold-500/20 bg-navy-950/95 text-white backdrop-blur-md">
      {/* Top micro bar */}
      <div className="hidden border-b border-white/10 bg-navy-900/90 text-xs text-ivory-warm/90 sm:block">
        <div className="container-royal flex items-center justify-between py-1.5">
          <div className="flex items-center gap-4">
            <span className="font-medium text-gold-300">{dict.tagline}</span>
            <span className="text-white/40">|</span>
            <span>Jaipur, Rajasthan • All India Service</span>
          </div>
          <div className="flex items-center gap-4">
            <a href={`tel:${phone}`} className="flex items-center gap-1.5 hover:text-gold-300">
              <Phone className="h-3.5 w-3.5 text-gold-400" />
              <span>{phone} (24×7)</span>
            </a>
            <Link href="/account" className="flex items-center gap-1 hover:text-gold-300">
              <User className="h-3.5 w-3.5" />
              <span>{dict.nav.account}</span>
            </Link>
            <Link href="/driver" className="flex items-center gap-1 text-white/75 hover:text-gold-300">
              <Car className="h-3.5 w-3.5" />
              <span>{dict.nav.driver}</span>
            </Link>
            <Link href="/admin" className="flex items-center gap-1 text-white/75 hover:text-gold-300">
              <Shield className="h-3.5 w-3.5" />
              <span>{dict.nav.admin}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="container-royal flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <BrandCrest className="h-10 w-10" />
          <div className="leading-tight">
            <span className="block font-display text-base font-bold tracking-wide text-gold-200 sm:text-lg">
              {brandName.replace(" Tours & Travels", "")}
            </span>
            <span className="block text-[10px] uppercase tracking-[0.2em] text-ivory-warm/80">
              Tours & Travels • Jaipur
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary navigation">
          {primaryLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition hover:text-gold-300 ${
                  active ? "text-gold-300" : "text-ivory-warm/90"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesOpen((v) => !v)}
              className="flex items-center gap-1 text-sm font-medium text-ivory-warm/90 transition hover:text-gold-300"
              aria-expanded={servicesOpen}
            >
              {dict.nav.more}
              <ChevronDown className="h-4 w-4" />
            </button>
            {servicesOpen && (
              <div className="absolute right-0 top-full w-56 pt-2">
                <div className="rounded-xl border border-gold-400/25 bg-navy-900 p-2 shadow-2xl">
                  {moreLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setServicesOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-ivory-warm/90 transition hover:bg-navy-700 hover:text-gold-300"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1 rounded-full border border-gold-400/40 bg-navy-900 px-3 py-1.5 text-xs font-semibold text-gold-200 transition hover:border-gold-300"
            aria-label="Switch language between English and Hindi"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{locale === "en" ? "हिंदी" : "EN"}</span>
          </button>

          <a
            href={buildWhatsAppUrl(whatsapp, "Hello Razzpurohit Tours & Travels, I would like a travel quote.")}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-full bg-gold-gradient px-4 py-2 text-xs font-bold text-navy-950 transition hover:brightness-105 sm:inline-flex"
          >
            {dict.getQuote}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-ivory-warm lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-navy-900 px-4 pb-6 pt-3 lg:hidden">
          <div className="grid gap-1">
            {[...primaryLinks, ...moreLinks].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-ivory-warm/90 hover:bg-navy-800 hover:text-gold-300"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center text-xs">
            <Link
              href="/account"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-white/15 py-2 text-ivory-warm hover:border-gold-400"
            >
              {dict.nav.account}
            </Link>
            <Link
              href="/driver"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-white/15 py-2 text-ivory-warm hover:border-gold-400"
            >
              {dict.nav.driver}
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-white/15 py-2 text-ivory-warm hover:border-gold-400"
            >
              {dict.nav.admin}
            </Link>
          </div>
          <a
            href={`tel:${phone}`}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gold-gradient py-3 text-sm font-bold text-navy-950"
          >
            <Phone className="h-4 w-4" />
            {dict.callNow}: {phone}
          </a>
        </div>
      )}
    </header>
  );
}
