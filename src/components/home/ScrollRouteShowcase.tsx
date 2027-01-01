"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { MapPin, Car, Plane } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { t } from "@/lib/i18n";

const STOPS = [
  { city: "Jaipur", noteEn: "Base & Airport (JAI)", noteHi: "मुख्य केंद्र व एयरपोर्ट" },
  { city: "Khatu Shyam / Salasar", noteEn: "Dharmik Yatra", noteHi: "धार्मिक यात्रा" },
  { city: "Ajmer / Pushkar", noteEn: "Spiritual Heritage", noteHi: "तीर्थ व संस्कृति" },
  { city: "Udaipur / Jodhpur", noteEn: "Royal Rajasthan", noteHi: "शाही राजस्थान" },
  { city: "Delhi / Agra", noteEn: "Golden Triangle", noteHi: "गोल्डन ट्रायंगल" },
  { city: "All India", noteEn: "Pan-India Outstation", noteHi: "संपूर्ण भारत" },
];

export function ScrollRouteShowcase() {
  const { locale } = useLanguage();
  const dict = t(locale);
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const carProgress = useTransform(scrollYProgress, [0.15, 0.85], ["0%", "96%"]);
  const planeProgress = useTransform(scrollYProgress, [0.1, 0.9], ["0%", "95%"]);
  const lineScale = useTransform(scrollYProgress, [0.15, 0.85], [0, 1]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-navy-jali py-20 text-white sm:py-24"
    >
      <div className="container-royal">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/40 bg-navy-900 px-3.5 py-1 text-xs font-semibold text-gold-300">
            <MapPin className="h-3.5 w-3.5" />
            Pan-India Connectivity
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
            {dict.sections.routeTitle}
          </h2>
          <p className="mt-3 text-sm text-ivory-warm/80 sm:text-base">{dict.sections.routeSub}</p>
        </div>

        {/* Scroll-driven animated car & route line */}
        <div className="relative mt-14 px-2 sm:px-6">
          {/* Subtle flight path arc */}
          <div className="relative mb-6 hidden h-12 sm:block" aria-hidden="true">
            <svg viewBox="0 0 1000 60" className="h-full w-full overflow-visible">
              <path
                d="M 20 50 Q 500 -25 980 50"
                fill="none"
                stroke="#DFBC54"
                strokeOpacity="0.35"
                strokeWidth="1.5"
                strokeDasharray="6 6"
              />
            </svg>
            <motion.div
              className="absolute top-1 text-gold-300"
              style={{ left: planeProgress }}
            >
              <Plane className="h-5 w-5 rotate-12 drop-shadow" />
            </motion.div>
          </div>

          {/* Highway Track */}
          <div className="relative h-2 w-full rounded-full bg-navy-700/80">
            <motion.div
              style={{ scaleX: lineScale, transformOrigin: "left" }}
              className="h-full w-full rounded-full bg-gold-gradient"
            />
            <motion.div
              style={{ left: carProgress }}
              className="absolute -top-5 -translate-x-1/2 rounded-full border border-gold-300 bg-navy-950 p-2 text-gold-300 shadow-gold-glow"
              aria-hidden="true"
            >
              <Car className="h-5 w-5" />
            </motion.div>
          </div>

          {/* Route Stops */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {STOPS.map((stop, idx) => (
              <div
                key={stop.city}
                className="rounded-xl border border-white/10 bg-navy-900/70 p-3.5 text-center backdrop-blur-sm transition hover:border-gold-400/50"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gold-500/20 text-xs font-bold text-gold-300">
                  {idx + 1}
                </span>
                <p className="mt-2 font-display text-sm font-bold text-white">{stop.city}</p>
                <p className="mt-0.5 text-xs text-ivory-warm/70">
                  {locale === "hi" ? stop.noteHi : stop.noteEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
