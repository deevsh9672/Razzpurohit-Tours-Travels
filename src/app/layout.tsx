import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Noto_Sans_Devanagari } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { PwaRegister } from "@/components/providers/PwaRegister";
import { AnalyticsScript } from "@/components/providers/AnalyticsScript";
import { getBrandConfig } from "@/lib/settings";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["600", "700"],
  display: "swap",
});
const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto-devanagari",
  weight: ["400", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#091326",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrandConfig();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://razzpurohittours.com";
  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: brand.seoTitle,
      template: `%s | ${brand.brandName}`,
    },
    description: brand.seoDescription,
    manifest: "/manifest.json",
    keywords: [
      "Razzpurohit Tours and Travels",
      "Jaipur cab service",
      "Jaipur airport pickup drop",
      "All India taxi",
      "Khatu Shyam Ji cab from Jaipur",
      "Rajasthan tour packages",
      "Dharmik Yatra",
      "Tempo Traveller Jaipur",
    ],
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: brand.brandName,
      title: brand.seoTitle,
      description: brand.seoDescription,
      images: [{ url: "/images/hero-jaipur.jpg", width: 1200, height: 630, alt: brand.brandName }],
    },
    twitter: {
      card: "summary_large_image",
      title: brand.seoTitle,
      description: brand.seoDescription,
      images: ["/images/hero-jaipur.jpg"],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const brand = await getBrandConfig();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://razzpurohittours.com";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: brand.brandName,
    url: baseUrl,
    telephone: `+91${brand.phone}`,
    email: brand.email,
    image: `${baseUrl}/images/hero-jaipur.jpg`,
    address: {
      "@type": "PostalAddress",
      addressLocality: brand.city,
      addressRegion: brand.state,
      addressCountry: "IN",
    },
    areaServed: "IN",
    openingHours: "Mo-Su 00:00-23:59",
    slogan: brand.taglineEn,
  };

  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${notoDevanagari.variable}`}
    >
      <body className="font-sans antialiased selection:bg-gold-200 selection:text-navy-950">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <MotionConfig reducedMotion="user">
          <LanguageProvider>
            {children}
            <PwaRegister />
            <AnalyticsScript />
          </LanguageProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
