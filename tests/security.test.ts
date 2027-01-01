import { describe, expect, it } from "vitest";
import { createBookingSchema, normalizedPhoneSchema } from "@/lib/validators";
import { buildWhatsAppUrl, formatINR, sanitizeCsvCell, sanitizeHref } from "@/lib/utils";

describe("Validators and security helpers", () => {
  it("normalizes valid Indian mobile numbers and rejects invalid ones", () => {
    expect(normalizedPhoneSchema.parse("+91 90790-53287")).toBe("9079053287");
    expect(() => normalizedPhoneSchema.parse("12345")).toThrow();
  });

  it("rejects spam honeypot submissions", () => {
    const res = createBookingSchema.safeParse({
      serviceType: "CAB",
      customerName: "Test Traveller",
      customerPhone: "9079053287",
      website: "http://spam.example",
    });
    expect(res.success).toBe(false);
  });

  it("formats null/zero prices as Get Quote", () => {
    expect(formatINR(null)).toBe("Get Quote");
    expect(formatINR(0)).toBe("Get Quote");
    expect(formatINR(1500)).toContain("1,500");
  });

  it("sanitizes CSV formula injection cells", () => {
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe("\"'=CMD|' /C calc'!A0\"");
  });

  it("blocks javascript: URLs and builds safe WhatsApp links", () => {
    expect(sanitizeHref("javascript:alert(1)")).toBe("/");
    expect(buildWhatsAppUrl("9079053287", "Hi")).toContain("https://wa.me/919079053287?text=Hi");
  });
});
