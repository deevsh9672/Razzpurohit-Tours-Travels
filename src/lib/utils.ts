import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import crypto from "crypto";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateReferenceId(prefix = "RPT"): string {
  const year = new Date().getFullYear();
  const bytes = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `${prefix}-${year}-${bytes}`;
}

export function generateReferralCode(name: string): string {
  const clean = name.replace(/[^a-zA-Z]/g, "").slice(0, 4).toUpperCase() || "TRIP";
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `RPT-${clean}${rand}`;
}

export function formatINR(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || amount === "") return "Get Quote";
  const num = Number(amount);
  if (Number.isNaN(num) || num <= 0) return "Get Quote";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function safeJsonParse<T>(input: string | null | undefined, fallback: T): T {
  if (!input) return fallback;
  try {
    return JSON.parse(input) as T;
  } catch {
    return fallback;
  }
}

export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  const trimmed = str.replace(/\r?\n/g, " ");
  const safe = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function formatDateIN(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function sanitizeHref(href: string | null | undefined, fallback = "/"): string {
  if (!href) return fallback;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  if (href.startsWith("#")) return href;
  try {
    const u = new URL(href);
    if (["http:", "https:", "tel:", "mailto:"].includes(u.protocol)) return href;
  } catch {
    return fallback;
  }
  return fallback;
}
