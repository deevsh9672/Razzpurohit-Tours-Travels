"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, subject, message, website }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to send message");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="card-royal p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h3 className="mt-3 font-display text-2xl font-bold text-navy-950">Message Received</h3>
        <p className="mt-2 text-sm text-navy-600">
          Thank you for reaching out. Our team will respond shortly over call or WhatsApp.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card-royal space-y-4 p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold text-navy-950">Send Us a Message</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-royal">Full Name *</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="input-royal" />
        </div>
        <div>
          <label className="label-royal">Mobile Number *</label>
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile" className="input-royal" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-royal">Email (Optional)</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-royal" />
        </div>
        <div>
          <label className="label-royal">Subject</label>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Cab, Tour, Corporate..." className="input-royal" />
        </div>
      </div>
      <div>
        <label className="label-royal">Message *</label>
        <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="input-royal" />
      </div>
      <div className="hidden" aria-hidden="true">
        <input tabIndex={-1} value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      {error && (
        <p className="flex items-center gap-1.5 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4" /> {error}
        </p>
      )}
      <button type="submit" disabled={loading} className="btn-gold">
        <Send className="h-4 w-4" /> {loading ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
