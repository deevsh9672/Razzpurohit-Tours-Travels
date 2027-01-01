"use client";

import React from "react";
import { Phone, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

export function FloatingActions({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  return (
    <div className="fixed bottom-4 left-4 z-40 flex flex-col gap-2 sm:bottom-5 sm:left-5">
      <a
        href={`tel:${phone}`}
        aria-label={`Call ${phone}`}
        title={`Call ${phone}`}
        className="group flex h-11 w-11 items-center justify-center rounded-full border border-gold-300/70 bg-navy-900 text-gold-200 shadow-lg transition-all duration-200 hover:w-auto hover:gap-2 hover:px-4 hover:bg-navy-800 hover:shadow-xl"
      >
        <Phone className="h-5 w-5 shrink-0 text-gold-400" />
        <span className="hidden whitespace-nowrap text-xs font-bold tracking-wide group-hover:inline">
          Call {phone}
        </span>
      </a>
      <a
        href={buildWhatsAppUrl(
          whatsapp,
          "Hello Razzpurohit Tours & Travels, I need help with a booking."
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        className="group flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition-all duration-200 hover:w-auto hover:gap-2 hover:px-4 hover:bg-emerald-500 hover:shadow-xl"
      >
        <MessageCircle className="h-5 w-5 shrink-0" />
        <span className="hidden whitespace-nowrap text-xs font-bold tracking-wide group-hover:inline">
          WhatsApp
        </span>
      </a>
    </div>
  );
}
