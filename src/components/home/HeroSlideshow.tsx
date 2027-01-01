"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Phone, ShieldCheck, Clock, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { sanitizeHref } from "@/lib/utils";

export interface BannerSlide {
  id: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  imageUrl: string;
  ctaLabelEn: string;
  ctaLabelHi: string;
  ctaHref: string;
}

const FALLBACK_SLIDES: BannerSlide[] = [
  {
    id: "default-1",
    titleEn: "Your Journey, Our Responsibility",
    titleHi: "सफर आपका, ज़िम्मेदारी हमारी",
    subtitleEn:
      "All India Taxi, Jaipur Airport Pickup & Drop, Dharmik Yatra, Rajasthan Tours & Complete Travel Desk — 24×7 support.",
    subtitleHi:
      "ऑल इंडिया टैक्सी, जयपुर एयरपोर्ट पिकअप और ड्रॉप, धार्मिक यात्रा, राजस्थान टूर पैकेज एवं संपूर्ण ट्रैवल सेवाएं — 24×7 सहायता।",
    imageUrl: "/images/hero-jaipur.jpg",
    ctaLabelEn: "Book a Journey",
    ctaLabelHi: "यात्रा बुक करें",
    ctaHref: "#booking-desk",
  },
  {
    id: "default-2",
    titleEn: "Sacred Dharmik Yatra & Heritage Tours",
    titleHi: "पावन धार्मिक यात्रा एवं विरासत दर्शन",
    subtitleEn:
      "Comfortable family pilgrimages and curated Rajasthan circuits starting from Jaipur with experienced chauffeurs.",
    subtitleHi:
      "जयपुर से अनुभवी ड्राइवरों के साथ आरामदायक पारिवारिक तीर्थ यात्रा और राजस्थान दर्शन पैकेज।",
    imageUrl: "/images/hero-amber.jpg",
    ctaLabelEn: "Explore Packages",
    ctaLabelHi: "पैकेज देखें",
    ctaHref: "/packages",
  },
  {
    id: "default-3",
    titleEn: "Clean Vehicles. Professional Service. Pan-India.",
    titleHi: "स्वच्छ वाहन। विश्वसनीय सेवा। संपूर्ण भारत में।",
    subtitleEn:
      "Sedan, SUV & Tempo Traveller options for airport transfers, weddings, corporate travel, and outstation routes.",
    subtitleHi:
      "एयरपोर्ट ट्रांसफर, विवाह समारोह, कॉर्पोरेट यात्रा और आउटस्टेशन रूट के लिए सेडान, एसयूवी व टेम्पो ट्रैवलर।",
    imageUrl: "/images/hero-desert.jpg",
    ctaLabelEn: "View Our Fleet",
    ctaLabelHi: "हमारे वाहन देखें",
    ctaHref: "/vehicles",
  },
];

export function HeroSlideshow({ banners, phone }: { banners: BannerSlide[]; phone: string }) {
  const { locale } = useLanguage();
  const slides = banners.length > 0 ? banners : FALLBACK_SLIDES;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(id);
  }, [slides.length]);

  const current = slides[index % slides.length];
  const title = locale === "hi" ? current.titleHi : current.titleEn;
  const subtitle = locale === "hi" ? current.subtitleHi : current.subtitleEn;
  const cta = locale === "hi" ? current.ctaLabelHi : current.ctaLabelEn;

  return (
    <section className="relative min-h-[540px] w-full overflow-hidden bg-navy-950 text-white sm:min-h-[620px]">
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0.25, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.2 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {/* Using img with eager fetch for immediate LCP control */}
          <img
            src={current.imageUrl}
            alt={current.titleEn}
            className="h-full w-full object-cover object-center"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/90 via-navy-950/60 to-navy-950/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/30" />
        </motion.div>
      </AnimatePresence>

      {/* Subtle golden arch contour overlay */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-full opacity-20" aria-hidden="true">
        <svg viewBox="0 0 1440 600" className="h-full w-full" preserveAspectRatio="none">
          <path
            d="M120 600V220Q120 60 720 20Q1320 60 1320 220V600"
            fill="none"
            stroke="#DFBC54"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Animated subtle flight path arc across upper sky */}
      <svg
        viewBox="0 0 1200 180"
        className="pointer-events-none absolute right-0 top-6 hidden w-[60%] opacity-65 md:block"
        aria-hidden="true"
      >
        <path
          id="heroFlightPath"
          d="M 40 150 Q 520 -20 1120 95"
          fill="none"
          stroke="#DFBC54"
          strokeWidth="1.5"
          strokeDasharray="6 8"
          strokeOpacity="0.6"
        />
        <motion.g
          initial={{ offsetDistance: "0%", opacity: 0 }}
          animate={{ offsetDistance: "100%", opacity: [0, 1, 1, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          style={{ offsetPath: 'path("M 40 150 Q 520 -20 1120 95")' }}
        >
          <path d="M-8,-2 L10,0 L-8,6 L-4,0 Z" fill="#DFBC54" />
        </motion.g>
      </svg>

      <div className="container-royal relative z-10 flex min-h-[540px] flex-col justify-center pb-28 pt-16 sm:min-h-[620px] sm:pb-36">
        <motion.div
          key={`copy-${current.id}-${locale}`}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-navy-900/70 px-3.5 py-1.5 text-xs font-semibold text-gold-200 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-gold-400" />
            <span>Jaipur, Rajasthan • Serving All of India</span>
          </div>

          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            {title}
          </h1>

          <p className="mt-2 font-display text-base italic text-gold-300 sm:text-lg">
            {locale === "hi" ? "Your Journey, Our Responsibility" : "Safar Aapka, Zimmedari Hamari"}
          </p>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-ivory-warm/90 sm:text-base">
            {subtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href={sanitizeHref(current.ctaHref, "#booking-desk")} className="btn-gold">
              {cta}
            </Link>
            <a href={`tel:${phone}`} className="btn-outline-gold">
              <Phone className="h-4 w-4" />
              {phone}
            </a>
          </div>

          <div className="mt-7 flex flex-wrap gap-5 text-xs font-medium text-ivory-warm/85">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-gold-400" /> Clean AC Vehicles
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-gold-400" /> 24×7 Booking Support
            </span>
          </div>
        </motion.div>

        {/* Slide Controls */}
        <div className="mt-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show slide ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-8 bg-gold-400" : "w-2 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-navy-900/60 text-white backdrop-blur transition hover:border-gold-400 hover:text-gold-300"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-navy-900/60 text-white backdrop-blur transition hover:border-gold-400 hover:text-gold-300"
              aria-label="Next slide"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
