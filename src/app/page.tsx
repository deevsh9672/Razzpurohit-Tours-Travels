import Link from "next/link";
import {
  ShieldCheck,
  Wallet,
  Award,
  Headphones,
  Plane,
  TrainFront,
  Bus,
  Building2,
  Car,
  Compass,
  ArrowRight,
  Star,
  Clock,
  MapPin,
  Users,
  Briefcase,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { HeroSlideshow } from "@/components/home/HeroSlideshow";
import { BookingBox } from "@/components/booking/BookingBox";
import { ScrollRouteShowcase } from "@/components/home/ScrollRouteShowcase";
import { ArchDivider } from "@/components/ui/RajasthaniArch";
import { Reveal } from "@/components/ui/Reveal";
import {
  getPublicBanners,
  getPublicVehicleCategories,
  getPublicPackages,
  getApprovedReviews,
  getPublicFaqs,
} from "@/lib/public-data";
import { getBrandConfig, getFeatureFlags } from "@/lib/settings";
import { formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [brand, flags, banners, categories, packages, reviews, faqs] = await Promise.all([
    getBrandConfig(),
    getFeatureFlags(),
    getPublicBanners(),
    getPublicVehicleCategories(),
    getPublicPackages(),
    getApprovedReviews(),
    getPublicFaqs(),
  ]);

  const featuredPackages = packages.filter((p) => p.isFeatured).slice(0, 6);

  const usps = [
    {
      icon: ShieldCheck,
      title: "Clean & Comfortable Vehicles",
      desc: "Regularly sanitized AC sedans, SUVs, and Tempo Travellers ready for city and highway drives.",
    },
    {
      icon: Wallet,
      title: "Affordable Rates",
      desc: "Transparent quotes with toll, parking, and state permits clearly shown separately at actuals.",
    },
    {
      icon: Award,
      title: "Professional Service",
      desc: "Courteous, route-experienced chauffeurs focused on safe, punctual family journeys.",
    },
    {
      icon: Headphones,
      title: "24×7 Booking Support",
      desc: `Direct call & WhatsApp assistance anytime on ${brand.phone} across India.`,
    },
  ];

  const deskServices = [
    {
      href: "/cabs",
      icon: Car,
      title: "All India Taxi & Cabs",
      desc: "Jaipur Airport pickup & drop, local sightseeing, one-way, round-trip & pan-India cabs.",
    },
    {
      href: "/packages?category=DHARMIK_YATRA",
      icon: Compass,
      title: "Dharmik Yatra & Tours",
      desc: "Khatu Shyam Ji, Salasar Balaji, Char Dham, Rajasthan & All India custom itineraries.",
    },
    {
      href: "/flights",
      icon: Plane,
      title: "Flight Booking Desk",
      desc: "Enquiry-based domestic & international flight assistance with verified quotes.",
    },
    {
      href: "/trains",
      icon: TrainFront,
      title: "Train Booking Enquiry",
      desc: "Personalized rail journey planning and reservation guidance across India.",
    },
    {
      href: "/buses",
      icon: Bus,
      title: "Bus Booking Enquiry",
      desc: "AC Sleeper, Volvo, and intercity coach enquiries for groups and families.",
    },
    {
      href: "/hotels",
      icon: Building2,
      title: "Hotel Booking Enquiry",
      desc: "Clean stays, heritage properties, and pilgrimage accommodations matched to your budget.",
    },
  ];

  return (
    <PublicShell>
      {/* 1. Cinematic Hero Slideshow */}
      <HeroSlideshow banners={banners} phone={brand.phone} />

      {/* 2. Floating Tabbed Booking Box */}
      <section id="booking-desk" className="relative z-20 -mt-20 pb-14 sm:-mt-28">
        <div className="container-royal">
          <BookingBox
            vehicleCategories={categories}
            packages={packages}
            phone={brand.phone}
            whatsapp={brand.whatsapp}
            googleMapsEnabled={flags.googleMapsEnabled}
          />
        </div>
      </section>

      {/* 3. USPs Strip */}
      <section className="bg-jali-subtle py-14">
        <div className="container-royal">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {usps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 0.07}>
                  <div className="card-royal h-full p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-gold-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-navy-950">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{item.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Fleet Showcase */}
      <section className="py-16 sm:py-20">
        <div className="container-royal">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="badge-gold">Our Fleet</span>
                <h2 className="mt-3 font-display text-3xl font-bold text-navy-950 sm:text-4xl">
                  Clean, Chauffeur-Driven AC Vehicles
                </h2>
                <p className="mt-2 max-w-xl text-sm text-navy-600 sm:text-base">
                  Choose the right comfort level for Jaipur Airport transfers, family tours, or pan-India road trips.
                </p>
              </div>
              <Link href="/vehicles" className="btn-navy py-2.5 text-xs">
                View All Vehicles <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {categories.map((cat, idx) => (
              <Reveal key={cat.id} delay={idx * 0.08}>
                <article className="card-royal group flex h-full flex-col overflow-hidden">
                  <div className="relative h-52 overflow-hidden bg-navy-900">
                    <img
                      src={cat.imageUrl || "/images/vehicle-sedan.jpg"}
                      alt={cat.nameEn}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-navy-950/80 px-3 py-1 text-[11px] font-semibold text-gold-300 backdrop-blur">
                      {cat.hasAc ? "AC Vehicle" : "Standard"}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-xl font-bold text-navy-950">{cat.nameEn}</h3>
                    <p className="mt-1 text-xs font-medium text-gold-700">{cat.subtitleEn}</p>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-navy-600">
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-gold-600" /> {cat.seatingLabel}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="h-3.5 w-3.5 text-gold-600" /> {cat.luggageLabel}
                      </span>
                    </div>
                    <div className="mt-auto flex items-center justify-between border-t border-ivory-border pt-4 mt-5">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-navy-500">
                          Outstation Rate
                        </p>
                        <p className="font-display text-lg font-bold text-navy-950">
                          {cat.ratePerKm ? `${formatINR(cat.ratePerKm)}/km` : "Get Quote"}
                        </p>
                      </div>
                      <Link
                        href={`/cabs?vehicle=${encodeURIComponent(cat.slug)}`}
                        className="btn-gold px-4 py-2 text-xs"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ArchDivider color="#091326" />

      {/* 5. Scroll-driven Route & Flight Path Animation */}
      <ScrollRouteShowcase />

      <ArchDivider flip color="#091326" />

      {/* 6. Featured Tour Packages */}
      <section className="py-16 sm:py-20">
        <div className="container-royal">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="badge-gold">Dharmik Yatra & Tours</span>
                <h2 className="mt-3 font-display text-3xl font-bold text-navy-950 sm:text-4xl">
                  Curated Tour Packages
                </h2>
                <p className="mt-2 max-w-xl text-sm text-navy-600 sm:text-base">
                  Customizable day-wise itineraries starting from Jaipur for families, groups, and pilgrims.
                </p>
              </div>
              <div className="flex gap-2">
                <Link href="/custom-trip" className="btn-gold py-2.5 text-xs">
                  Build Custom Trip
                </Link>
                <Link href="/packages" className="btn-navy py-2.5 text-xs">
                  View All <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredPackages.map((pkg, idx) => (
              <Reveal key={pkg.id} delay={idx * 0.06}>
                <article className="card-royal group flex h-full flex-col overflow-hidden">
                  <div className="relative h-52 overflow-hidden bg-navy-900">
                    <img
                      src={pkg.imageUrl || "/images/dest-dharmik.jpg"}
                      alt={pkg.titleEn}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-gold-gradient px-3 py-1 text-[11px] font-bold text-navy-950">
                      {pkg.category === "DHARMIK_YATRA"
                        ? "Dharmik Yatra"
                        : pkg.category === "RAJASTHAN"
                        ? "Rajasthan"
                        : "All India"}
                    </span>
                    <span className="absolute bottom-3 right-3 rounded-full bg-navy-950/85 px-3 py-1 text-[11px] font-semibold text-white">
                      {pkg.durationDays}D / {pkg.durationNights}N
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-xl font-bold text-navy-950 group-hover:text-gold-700 transition">
                      {pkg.titleEn}
                    </h3>
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-navy-500">
                      <MapPin className="h-3.5 w-3.5 text-gold-600 shrink-0" />
                      <span className="line-clamp-1">{pkg.destinations}</span>
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-navy-600 line-clamp-2">
                      {pkg.summaryEn}
                    </p>
                    <div className="mt-auto flex items-center justify-between border-t border-ivory-border pt-4 mt-5">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-navy-500">
                          Starting Fare
                        </p>
                        <p className="font-display text-lg font-bold text-navy-950">
                          {pkg.priceFrom ? formatINR(pkg.priceFrom) : "Get Quote"}
                        </p>
                      </div>
                      <Link
                        href={`/packages/${pkg.slug}`}
                        className="btn-navy px-4 py-2 text-xs"
                      >
                        Itinerary <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Complete Travel Desk */}
      <section className="bg-ivory-warm py-16 sm:py-20">
        <div className="container-royal">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge-gold">Complete Travel Desk</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-navy-950 sm:text-4xl">
              Every Journey, Handled With Care
            </h2>
            <p className="mt-2 text-sm text-navy-600 sm:text-base">
              Flight, Train, Bus, and Hotel bookings are handled via personalized enquiry with verified options.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {deskServices.map((svc, idx) => {
              const Icon = svc.icon;
              return (
                <Reveal key={svc.title} delay={idx * 0.05}>
                  <Link href={svc.href} className="card-royal flex h-full flex-col p-6 group">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-100 text-gold-800 transition group-hover:bg-navy-900 group-hover:text-gold-300">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-navy-950">
                      {svc.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-navy-600">{svc.desc}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-gold-700">
                      Explore & Enquire <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Verified Reviews (ZERO invented reviews — shows empty prompt if none approved yet) */}
      <section className="py-16 sm:py-20">
        <div className="container-royal">
          <div className="mx-auto max-w-2xl text-center">
            <span className="badge-gold">Verified Reviews</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-navy-950 sm:text-4xl">
              Traveller Experiences
            </h2>
          </div>
          {reviews.length === 0 ? (
            <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-dashed border-gold-300 bg-white p-8 text-center">
              <Clock className="mx-auto h-8 w-8 text-gold-600" />
              <p className="mt-3 font-display text-lg font-bold text-navy-950">
                Real Reviews Only — No Fake Testimonials
              </p>
              <p className="mt-1.5 text-sm text-navy-600">
                Verified customer reviews submitted after completed trips will appear here once approved by our team.
              </p>
              <Link href="/account" className="btn-navy mt-5 py-2.5 text-xs">
                Sign In to Review a Completed Trip
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {reviews.map((rev) => (
                <article key={rev.id} className="card-royal p-6">
                  <div className="flex items-center gap-1 text-gold-500">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-gold-400" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-navy-700">&ldquo;{rev.comment}&rdquo;</p>
                  <p className="mt-4 text-xs font-bold text-navy-950">{rev.user.name}</p>
                  {rev.package?.titleEn && (
                    <p className="text-[11px] text-navy-500">{rev.package.titleEn}</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 9. FAQ Preview */}
      <section className="bg-ivory-warm py-16">
        <div className="container-royal max-w-4xl">
          <div className="text-center">
            <span className="badge-gold">Quick Answers</span>
            <h2 className="mt-3 font-display text-3xl font-bold text-navy-950">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="mt-8 space-y-3">
            {faqs.slice(0, 4).map((faq) => (
              <details
                key={faq.id}
                className="group rounded-2xl border border-ivory-border bg-white p-5 open:border-gold-400"
              >
                <summary className="cursor-pointer list-none font-display text-base font-bold text-navy-950">
                  {faq.questionEn}
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-navy-600">{faq.answerEn}</p>
              </details>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link href="/faq" className="btn-navy py-2.5 text-xs">
              View All FAQs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
