import { prisma } from "./prisma";

export interface BrandConfig {
  brandName: string;
  taglineEn: string;
  taglineHi: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  state: string;
  hours: string;
  gstEnabled: boolean;
  gstRate: number;
  gstNumber: string;
  legalName: string;
  advancePercent: number;
  seoTitle: string;
  seoDescription: string;
  mapEmbedUrl: string;
  socialInstagram: string;
  socialFacebook: string;
  socialYoutube: string;
}

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  brandName: "Razzpurohit Tours & Travels",
  taglineEn: "Your Journey, Our Responsibility",
  taglineHi: "Safar Aapka, Zimmedari Hamari",
  phone: process.env.NEXT_PUBLIC_BRAND_PHONE || "9079053287",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919079053287",
  email: "bookings@razzpurohittours.com",
  address: "Jaipur, Rajasthan, India",
  city: "Jaipur",
  state: "Rajasthan",
  hours: "24×7 Booking Support",
  gstEnabled: false,
  gstRate: 5,
  gstNumber: "",
  legalName: "Razzpurohit Tours & Travels",
  advancePercent: 25,
  seoTitle: "Razzpurohit Tours & Travels | Jaipur Cab, Tour Packages & All India Taxi",
  seoDescription:
    "Book clean AC cabs, Jaipur Airport pickup & drop, outstation taxis, Dharmik Yatra, Rajasthan tours, and Flight, Train, Bus & Hotel enquiries across India. Call/WhatsApp 9079053287.",
  mapEmbedUrl: "https://www.google.com/maps?q=Jaipur,Rajasthan,India&output=embed",
  socialInstagram: "",
  socialFacebook: "",
  socialYoutube: "",
};

export async function getBrandConfig(): Promise<BrandConfig> {
  try {
    const rows = await prisma.siteSetting.findMany();
    const map = new Map(rows.map((r) => [r.key, r.value]));
    return {
      brandName: map.get("brand_name") || DEFAULT_BRAND_CONFIG.brandName,
      taglineEn: map.get("tagline_en") || DEFAULT_BRAND_CONFIG.taglineEn,
      taglineHi: map.get("tagline_hi") || DEFAULT_BRAND_CONFIG.taglineHi,
      phone: map.get("phone") || DEFAULT_BRAND_CONFIG.phone,
      whatsapp: map.get("whatsapp") || DEFAULT_BRAND_CONFIG.whatsapp,
      email: map.get("email") || DEFAULT_BRAND_CONFIG.email,
      address: map.get("address") || DEFAULT_BRAND_CONFIG.address,
      city: map.get("city") || DEFAULT_BRAND_CONFIG.city,
      state: map.get("state") || DEFAULT_BRAND_CONFIG.state,
      hours: map.get("hours") || DEFAULT_BRAND_CONFIG.hours,
      gstEnabled: map.get("gst_enabled") === "true",
      gstRate: Number(map.get("gst_rate") ?? DEFAULT_BRAND_CONFIG.gstRate) || 0,
      gstNumber: map.get("gst_number") || "",
      legalName: map.get("legal_name") || DEFAULT_BRAND_CONFIG.legalName,
      advancePercent: Math.max(
        5,
        Math.min(100, Number(map.get("advance_percent") ?? DEFAULT_BRAND_CONFIG.advancePercent) || 25)
      ),
      seoTitle: map.get("seo_title") || DEFAULT_BRAND_CONFIG.seoTitle,
      seoDescription: map.get("seo_description") || DEFAULT_BRAND_CONFIG.seoDescription,
      mapEmbedUrl: map.get("map_embed_url") || DEFAULT_BRAND_CONFIG.mapEmbedUrl,
      socialInstagram: map.get("social_instagram") || "",
      socialFacebook: map.get("social_facebook") || "",
      socialYoutube: map.get("social_youtube") || "",
    };
  } catch {
    return DEFAULT_BRAND_CONFIG;
  }
}

export function getFeatureFlags() {
  return {
    googleMapsEnabled: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY),
    razorpayEnabled: Boolean(
      process.env.RAZORPAY_KEY_ID &&
        process.env.RAZORPAY_KEY_SECRET &&
        process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
    ),
    smtpEnabled: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
    whatsappApiEnabled: Boolean(
      process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
    ),
    analyticsEnabled: Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID),
  };
}
