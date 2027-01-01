"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  Plane,
  TrainFront,
  Bus,
  Building2,
  Compass,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { t } from "@/lib/i18n";
import { InlineHotelBrowser, InlineBusBrowser } from "@/components/booking/InlineHotelBusBrowser";
import {
  InlineCabBrowser,
  InlineTourBrowser,
  InlineFlightBrowser,
  InlineTrainBrowser,
} from "@/components/booking/InlineAllTabsBrowsers";

export interface VehicleCategoryOption {
  id: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  seatingLabel: string;
  ratePerKm: number | null;
  airportBaseFare: number | null;
  localPackage8h80km: number | null;
  imageUrl?: string | null;
}

export interface PackageOption {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  durationDays: number;
  durationNights: number;
  category?: string;
  priceFrom?: number | null;
  imageUrl?: string | null;
  destinations?: string;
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

export function BookingBox({
  defaultTab = "CAB",
  vehicleCategories,
  packages,
}: BookingBoxProps) {
  const { locale } = useLanguage();
  const dict = t(locale);
  const [tab, setTab] = useState<ServiceTab>(defaultTab);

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
                onClick={() => setTab(item.id)}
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

      {/* Live Interactive Body for All 6 Services */}
      <div className="p-4 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {tab === "CAB" && <InlineCabBrowser vehicleCategories={vehicleCategories} />}
            {tab === "TOUR" && <InlineTourBrowser packages={packages} />}
            {tab === "FLIGHT" && <InlineFlightBrowser />}
            {tab === "TRAIN" && <InlineTrainBrowser />}
            {tab === "BUS" && <InlineBusBrowser />}
            {tab === "HOTEL" && <InlineHotelBrowser />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
