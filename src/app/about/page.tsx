import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Award, Headphones, HeartHandshake } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { getBrandConfig } from "@/lib/settings";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Razzpurohit Tours & Travels, Jaipur — Your Journey, Our Responsibility / Safar Aapka, Zimmedari Hamari.",
};
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const brand = await getBrandConfig();
  return (
    <PublicShell>
      <section className="bg-navy-jali py-14 text-white">
        <div className="container-royal">
          <h1 className="font-display text-3xl font-bold sm:text-5xl">About {brand.brandName}</h1>
          <p className="mt-2 font-display text-lg italic text-gold-300">
            {brand.taglineEn} • {brand.taglineHi}
          </p>
        </div>
      </section>
      <section className="container-royal py-14 space-y-10">
        <div className="mx-auto max-w-3xl space-y-4 text-base leading-relaxed text-navy-700">
          <p>
            Based in Jaipur, Rajasthan, <strong>{brand.brandName}</strong> is dedicated to making
            every journey safe, comfortable, and stress-free across India. Whether you need a timely
            Jaipur Airport pickup, a serene Dharmik Yatra to Khatu Shyam Ji or Salasar Balaji, a
            Royal Rajasthan holiday, or travel desk assistance for Flights, Trains, Buses, and Hotels,
            our team treats your journey as our personal responsibility.
          </p>
          <p>
            We believe in complete transparency: no inflated claims, no fake reviews, and clear
            quotations where tolls, parking, and interstate permits are shown separately at actuals.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: ShieldCheck, title: "Clean & Comfortable Vehicles", desc: "Well-maintained AC Sedans, SUVs & Tempo Travellers." },
            { icon: HeartHandshake, title: "Transparent Pricing", desc: "Honest quotes with zero hidden surprises." },
            { icon: Award, title: "Professional Service", desc: "Experienced chauffeurs focused on family safety." },
            { icon: Headphones, title: "24×7 Support", desc: `Direct Call & WhatsApp support on ${brand.phone}.` },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card-royal p-6">
                <Icon className="h-7 w-7 text-gold-600" />
                <h2 className="mt-3 font-display text-lg font-bold text-navy-950">{item.title}</h2>
                <p className="mt-1.5 text-sm text-navy-600">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="text-center">
          <Link href="/contact" className="btn-gold">Contact Our Jaipur Desk</Link>
        </div>
      </section>
    </PublicShell>
  );
}
