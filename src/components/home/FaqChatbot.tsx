"use client";

import React, { useState } from "react";
import { MessageSquareText, X, Send, Phone, MessageCircle, UserCheck } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

interface ChatMsg {
  sender: "bot" | "user";
  text: string;
}

const QUICK_FAQS = [
  {
    q: "How do I book a cab?",
    a: "Fill the Cab tab on our home page to get an instant reference ID, then tap WhatsApp to confirm with our 24×7 desk or call 9079053287.",
  },
  {
    q: "Are tolls & parking included?",
    a: "No. Toll tax, parking charges, and interstate entry permits are shown separately and billed strictly at actuals.",
  },
  {
    q: "Do you handle Flight, Train, Bus & Hotel?",
    a: "Yes! Use the respective enquiry tabs on our website. We arrange verified options and share a transparent custom quote.",
  },
  {
    q: "Why does it say Get Quote?",
    a: "Fares vary by travel date, route distance, vehicle type, and season. We share transparent quotes with no hidden fees.",
  },
  {
    q: "How to track or cancel booking?",
    a: "Open 'Track Booking' in the top menu, enter your Reference ID and phone number to check status or submit a cancellation request.",
  },
];

export function FaqChatbot({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      sender: "bot",
      text: "Namaste! Welcome to Razzpurohit Tours & Travels. Choose a quick question below or request a callback from our team.",
    },
  ]);
  const [input, setInput] = useState("");
  const [handoverMode, setHandoverMode] = useState(false);
  const [name, setName] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [handoverDone, setHandoverDone] = useState(false);

  function answerFaq(q: string) {
    const match = QUICK_FAQS.find((f) => f.q === q);
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: q },
      {
        sender: "bot",
        text: match
          ? match.a
          : "Our team can answer this directly. Tap 'Talk to Human' to request a callback or chat on WhatsApp.",
      },
    ]);
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput("");
    const lower = trimmed.toLowerCase();
    const match = QUICK_FAQS.find(
      (f) =>
        lower.includes("toll") && f.q.toLowerCase().includes("toll") ||
        lower.includes("book") && f.q.toLowerCase().includes("book") ||
        (lower.includes("flight") || lower.includes("train") || lower.includes("bus") || lower.includes("hotel")) &&
          f.q.toLowerCase().includes("flight") ||
        (lower.includes("price") || lower.includes("fare") || lower.includes("quote") || lower.includes("rate")) &&
          f.q.toLowerCase().includes("quote") ||
        (lower.includes("cancel") || lower.includes("track")) && f.q.toLowerCase().includes("track")
    );
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: trimmed },
      {
        sender: "bot",
        text: match
          ? match.a
          : "Let me connect you with our Jaipur travel desk for an exact answer. Click 'Talk to Human' below or reach us at 9079053287.",
      },
    ]);
  }

  async function submitHandover(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/chatbot/handover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorName: name,
          visitorPhone: userPhone,
          question: messages.filter((m) => m.sender === "user").map((m) => m.text).join(" | ") || "Requested human callback",
          transcript: messages,
        }),
      });
      if (res.ok) {
        setHandoverDone(true);
        setHandoverMode(false);
        setMessages((prev) => [
          ...prev,
          { sender: "bot", text: `Thank you ${name}! Our team has received your request and will reach out to ${userPhone} shortly.` },
        ]);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-13 items-center gap-2 rounded-full border border-gold-300/70 bg-navy-900 px-4 py-3 text-xs font-bold text-gold-200 shadow-royal transition hover:bg-navy-800"
          aria-label="Open travel help assistant"
        >
          <MessageSquareText className="h-5 w-5 text-gold-400" />
          <span className="hidden sm:inline">Help & FAQ</span>
        </button>
      ) : (
        <div className="flex h-[460px] w-[330px] max-w-[92vw] flex-col overflow-hidden rounded-2xl border border-gold-400/40 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-navy-950 px-4 py-3 text-white">
            <div>
              <p className="font-display text-sm font-bold text-gold-300">Travel Assistant</p>
              <p className="text-[11px] text-ivory-warm/75">Instant FAQ • Human Handover</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-white/75 hover:bg-white/10 hover:text-white"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto bg-ivory p-3 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] rounded-xl px-3 py-2 leading-relaxed ${
                  m.sender === "bot"
                    ? "border border-ivory-border bg-white text-navy-900"
                    : "ml-auto bg-navy-900 text-gold-100"
                }`}
              >
                {m.text}
              </div>
            ))}

            {!handoverMode && !handoverDone && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_FAQS.map((f) => (
                  <button
                    key={f.q}
                    type="button"
                    onClick={() => answerFaq(f.q)}
                    className="rounded-full border border-gold-300 bg-gold-50 px-2.5 py-1 text-[11px] font-medium text-navy-900 transition hover:bg-gold-100"
                  >
                    {f.q}
                  </button>
                ))}
              </div>
            )}

            {handoverMode && (
              <form onSubmit={submitHandover} className="space-y-2 rounded-xl border border-gold-300 bg-white p-3">
                <p className="font-semibold text-navy-900">Request Human Callback</p>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="input-royal py-1.5 text-xs"
                />
                <input
                  required
                  value={userPhone}
                  onChange={(e) => setUserPhone(e.target.value)}
                  placeholder="10-digit Mobile Number"
                  className="input-royal py-1.5 text-xs"
                />
                <button disabled={submitting} className="btn-gold w-full py-2 text-xs">
                  {submitting ? "Sending..." : "Request Callback"}
                </button>
              </form>
            )}
          </div>

          <div className="border-t border-ivory-border bg-white p-2.5">
            <div className="mb-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setHandoverMode((v) => !v)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-navy-200 bg-navy-50 py-1.5 text-[11px] font-semibold text-navy-800 hover:bg-navy-100"
              >
                <UserCheck className="h-3.5 w-3.5" /> Talk to Human
              </button>
              <a
                href={buildWhatsAppUrl(whatsapp, "Hello! I need help from your Jaipur travel desk.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-600 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </a>
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center justify-center rounded-lg border border-gold-300 bg-gold-50 px-2.5 py-1.5 text-[11px] font-semibold text-navy-900"
                aria-label="Call"
              >
                <Phone className="h-3.5 w-3.5" />
              </a>
            </div>
            <form onSubmit={handleSend} className="flex gap-1.5">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a quick question..."
                className="input-royal py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-gold-300 hover:bg-navy-700"
                aria-label="Send message"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
