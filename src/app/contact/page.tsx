import type { Metadata } from "next";
import { Phone, MessageCircle, Mail, MapPin, Clock } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { ContactFormClient } from "@/components/contact/ContactFormClient";
import { getBrandConfig } from "@/lib/settings";
import { buildWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact Us — Jaipur, Rajasthan",
  description: "Contact Razzpurohit Tours & Travels on 9079053287 (Call + WhatsApp) for 24×7 booking support across India.",
};
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const brand = await getBrandConfig();
  return (
    <PublicShell>
      <section className="bg-navy-jali py-14 text-white">
        <div className="container-royal">
          <h1 className="font-display text-3xl font-bold sm:text-5xl">Contact Us</h1>
          <p className="mt-2 max-w-xl text-sm text-ivory-warm/85">
            24×7 booking support for cabs, tour packages, and complete travel desk enquiries across India.
          </p>
        </div>
      </section>

      <section className="container-royal py-12">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="card-royal space-y-4 p-6">
              <h2 className="font-display text-xl font-bold text-navy-950">Direct Desk</h2>
              <div className="space-y-3 text-sm text-navy-700">
                <a href={`tel:${brand.phone}`} className="flex items-center gap-3 hover:text-gold-700">
                  <Phone className="h-5 w-5 text-gold-600" />
                  <span className="font-bold">{brand.phone} (Call)</span>
                </a>
                <a
                  href={buildWhatsAppUrl(brand.whatsapp, "Hello Razzpurohit Tours & Travels!")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 hover:text-emerald-700"
                >
                  <MessageCircle className="h-5 w-5 text-emerald-600" />
                  <span className="font-bold">{brand.phone} (WhatsApp)</span>
                </a>
                <a href={`mailto:${brand.email}`} className="flex items-center gap-3 hover:text-gold-700">
                  <Mail className="h-5 w-5 text-gold-600" />
                  <span>{brand.email}</span>
                </a>
                <p className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 shrink-0 text-gold-600" />
                  <span>{brand.address}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-gold-600" />
                  <span>{brand.hours}</span>
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-ivory-border shadow-sm">
              <iframe
                title="Razzpurohit Tours & Travels Jaipur Location"
                src={brand.mapEmbedUrl}
                className="h-72 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactFormClient />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
