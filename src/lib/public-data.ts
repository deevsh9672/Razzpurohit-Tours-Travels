import { prisma } from "./prisma";
import type { BannerSlide } from "@/components/home/HeroSlideshow";
import type { VehicleCategoryOption, PackageOption } from "@/components/booking/BookingBox";

export interface PublicVehicleCategory extends VehicleCategoryOption {
  subtitleEn: string | null;
  subtitleHi: string | null;
  descriptionEn: string | null;
  descriptionHi: string | null;
  luggageLabel: string;
  hasAc: boolean;
  imageUrl: string | null;
  features: string[];
  minKmPerDay: number | null;
  driverAllowancePerDay: number | null;
  nightCharge: number | null;
}

export interface ItineraryDay {
  day: number;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
}

export interface PublicPackage extends PackageOption {
  category: "DHARMIK_YATRA" | "RAJASTHAN" | "ALL_INDIA";
  startingCity: string;
  destinations: string;
  summaryEn: string;
  summaryHi: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary: ItineraryDay[];
  priceFrom: number | null;
  imageUrl: string | null;
  isFeatured: boolean;
  metaTitle: string | null;
  metaDesc: string | null;
}

function parseList(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function parseItinerary(raw: string | null | undefined): ItineraryDay[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Structural catalog defaults (zero invented prices, reviews, or stats)
// Used only if MySQL is unreachable at build time; live DB always takes priority.
const DEFAULT_CATEGORIES: PublicVehicleCategory[] = [
  {
    id: "cat-hatchback",
    slug: "hatchback",
    nameEn: "Compact Hatchback",
    nameHi: "कॉम्पैक्ट हैचबैक",
    subtitleEn: "Affordable city rides & short airport transfers",
    subtitleHi: "किफायती शहर और एयरपोर्ट यात्रा के लिए उपयुक्त",
    descriptionEn:
      "Clean, fuel-efficient 4-seater AC hatchback cabs ideal for budget city rides, solo travellers, and quick Jaipur Airport pickups.",
    descriptionHi:
      "किफायती शहर सफर, एकल यात्रा और जयपुर एयरपोर्ट पिकअप के लिए स्वच्छ एसी 4-सीटर हैचबैक।",
    seatingLabel: "4 Passengers + Driver",
    luggageLabel: "1–2 Small/Medium Bags",
    hasAc: true,
    imageUrl: "/images/hero-jaipur.jpg",
    features: ["Air Conditioned", "Budget Friendly", "Easy City Navigation", "24×7 Support"],
    ratePerKm: null,
    minKmPerDay: null,
    driverAllowancePerDay: null,
    nightCharge: null,
    airportBaseFare: null,
    localPackage8h80km: null,
  },
  {
    id: "cat-sedan",
    slug: "sedan",
    nameEn: "Executive Sedan",
    nameHi: "एग्ज़ीक्यूटिव सेडान",
    subtitleEn: "Ideal for couples, solo & business trips",
    subtitleHi: "कपल्स, एकल और बिज़नेस यात्रा के लिए उपयुक्त",
    descriptionEn:
      "Clean, air-conditioned 4-seater sedan cabs suitable for Jaipur Airport transfers, local sightseeing, and comfortable highway journeys across India.",
    descriptionHi:
      "जयपुर एयरपोर्ट ट्रांसफर, लोकल साइटसीइंग और आरामदायक हाईवे यात्रा के लिए स्वच्छ और एयर-कंडीशन्ड 4-सीटर सेडान।",
    seatingLabel: "4 Passengers + Driver",
    luggageLabel: "2–3 Medium Bags",
    hasAc: true,
    imageUrl: "/images/vehicle-sedan.jpg",
    features: ["Air Conditioned", "Sanitized Interiors", "Experienced Chauffeur", "24×7 Support"],
    ratePerKm: null,
    minKmPerDay: null,
    driverAllowancePerDay: null,
    nightCharge: null,
    airportBaseFare: null,
    localPackage8h80km: null,
  },
  {
    id: "cat-suv",
    slug: "suv",
    nameEn: "Premium SUV / MPV",
    nameHi: "प्रीमियम एसयूवी / एमपीवी",
    subtitleEn: "Spacious comfort for families & long outstation trips",
    subtitleHi: "परिवार और लंबी आउटस्टेशन यात्रा के लिए आरामदायक",
    descriptionEn:
      "Spacious 6–7 seater AC SUVs designed for multi-city Rajasthan tours, Dharmik Yatras, highway comfort, and generous luggage capacity.",
    descriptionHi:
      "राजस्थान टूर, धार्मिक यात्रा और पारिवारिक भ्रमण के लिए अधिक लेगरूम व लगेज स्पेस वाली 6–7 सीटर एसी एसयूवी।",
    seatingLabel: "6–7 Passengers + Driver",
    luggageLabel: "4–5 Large Bags",
    hasAc: true,
    imageUrl: "/images/vehicle-suv.jpg",
    features: ["Dual-Zone AC", "Pushback Comfort", "Carrier on Request", "Highway Experienced Driver"],
    ratePerKm: null,
    minKmPerDay: null,
    driverAllowancePerDay: null,
    nightCharge: null,
    airportBaseFare: null,
    localPackage8h80km: null,
  },
  {
    id: "cat-tempo",
    slug: "tempo-traveller",
    nameEn: "Tempo Traveller",
    nameHi: "टेम्पो ट्रैवलर",
    subtitleEn: "Best for group tours, pilgrimages & family events",
    subtitleHi: "ग्रुप टूर, तीर्थ यात्रा और पारिवारिक आयोजनों के लिए श्रेष्ठ",
    descriptionEn:
      "Well-maintained 12 to 17 seater AC Tempo Travellers with pushback seats and wide aisles — ideal for group Rajasthan circuits and Dharmik Yatra.",
    descriptionHi:
      "पुशबैक सीटों और पर्याप्त स्पेस के साथ 12 से 17 सीटर एसी टेम्पो ट्रैवलर — ग्रुप टूर और धार्मिक यात्रा के लिए उपयुक्त।",
    seatingLabel: "12–17 Passengers + Driver",
    luggageLabel: "Full Group Luggage",
    hasAc: true,
    imageUrl: "/images/vehicle-tempo.jpg",
    features: ["Pushback Seats", "Charging Points", "First-Aid Kit", "Dedicated Tour Driver"],
    ratePerKm: null,
    minKmPerDay: null,
    driverAllowancePerDay: null,
    nightCharge: null,
    airportBaseFare: null,
    localPackage8h80km: null,
  },
  {
    id: "cat-mini-bus",
    slug: "mini-bus",
    nameEn: "Mini Tourist Bus (27–35 Seater)",
    nameHi: "मिनी टूरिस्ट बस (27–35 सीटर)",
    subtitleEn: "Ideal for weddings, school trips & large family yatras",
    subtitleHi: "शादी समारोह, स्कूल ट्रिप और बड़ी पारिवारिक यात्रा के लिए श्रेष्ठ",
    descriptionEn:
      "Spacious 27 to 35 seater AC deluxe mini coach buses with pushback seats, luggage bay, and experienced commercial drivers for Rajasthan & All India tours.",
    descriptionHi:
      "पुशबैक सीटों, लगेज स्पेस और अनुभवी ड्राइवरों के साथ 27–35 सीटर एसी डीलक्स मिनी टूरिस्ट बस।",
    seatingLabel: "27–35 Passengers + Driver",
    luggageLabel: "Dedicated Luggage Bay",
    hasAc: true,
    imageUrl: "/images/vehicle-luxury-bus.jpg",
    features: ["2×2 Pushback Seats", "High-Power AC", "Mic & Music System", "First-Aid Kit"],
    ratePerKm: null,
    minKmPerDay: null,
    driverAllowancePerDay: null,
    nightCharge: null,
    airportBaseFare: null,
    localPackage8h80km: null,
  },
  {
    id: "cat-luxury-bus",
    slug: "luxury-bus",
    nameEn: "Luxury AC Coach Bus (45–52 Seater)",
    nameHi: "लक्ज़री एसी कोच बस (45–52 सीटर)",
    subtitleEn: "Premium Volvo-class comfort for corporate & group tours",
    subtitleHi: "कॉर्पोरेट टूर, विवाह बारात और बड़े ग्रुप के लिए प्रीमियम आराम",
    descriptionEn:
      "Full-size 45 to 52 seater air-suspension luxury AC tourist buses with reclining seats, wide panoramic windows, and large undercarriage luggage bays for pan-India travel.",
    descriptionHi:
      "एयर-सस्पेंशन, रिक्लाइनिंग सीटों और विशाल लगेज स्पेस के साथ 45–52 सीटर लक्ज़री एसी टूरिस्ट कोच बस।",
    seatingLabel: "45–52 Passengers + Crew",
    luggageLabel: "Under-floor Cargo Bay",
    hasAc: true,
    imageUrl: "/images/vehicle-luxury-bus.jpg",
    features: ["Air Suspension", "Reclining Luxury Seats", "Charging Ports & PA System", "Experienced Crew"],
    ratePerKm: null,
    minKmPerDay: null,
    driverAllowancePerDay: null,
    nightCharge: null,
    airportBaseFare: null,
    localPackage8h80km: null,
  },
];

const DEFAULT_PACKAGES: PublicPackage[] = [
  {
    id: "pkg-khatu",
    slug: "khatu-shyam-salasar-balaji-yatra",
    titleEn: "Khatu Shyam Ji & Salasar Balaji Yatra",
    titleHi: "खाटू श्याम जी एवं सालासर बालाजी यात्रा",
    category: "DHARMIK_YATRA",
    durationDays: 2,
    durationNights: 1,
    startingCity: "Jaipur",
    destinations: "Jaipur • Khatu Shyam Ji • Salasar Balaji • Jaipur",
    summaryEn: "A serene spiritual circuit from Jaipur covering Shri Khatu Shyam Ji Dham and Salasar Balaji Temple with flexible darshan timings.",
    summaryHi: "जयपुर से निजी एसी वाहन और लचीले दर्शन समय के साथ श्री खाटू श्याम जी धाम व सालासर बालाजी की पावन यात्रा।",
    highlights: ["Private AC Vehicle", "Doorstep Jaipur Pickup", "Flexible Darshan Timings", "Hotel Assistance on Request"],
    inclusions: ["Dedicated AC vehicle with experienced chauffeur", "Pickup & drop in Jaipur", "24×7 travel desk support"],
    exclusions: ["Toll, parking & state permits (at actuals)", "Meals & personal expenses", "Hotels (on request)"],
    itinerary: [
      { day: 1, titleEn: "Jaipur to Khatu Shyam Ji & Salasar Balaji", titleHi: "जयपुर से खाटू श्याम जी व सालासर बालाजी", descEn: "Morning pickup from Jaipur, darshan at Khatu Shyam Ji, proceed to Salasar Balaji for evening aarti.", descHi: "सुबह जयपुर से प्रस्थान, खाटू श्याम जी दर्शन के बाद सालासर बालाजी संध्या आरती।" },
      { day: 2, titleEn: "Morning Darshan & Return", titleHi: "प्रातः दर्शन एवं जयपुर वापसी", descEn: "Morning darshan and optional Jeen Mata visit before comfortable return to Jaipur.", descHi: "प्रातः दर्शन के उपरांत जयपुर वापसी।" },
    ],
    priceFrom: null,
    imageUrl: "/images/dest-dharmik.jpg",
    isFeatured: true,
    metaTitle: null,
    metaDesc: null,
  },
  {
    id: "pkg-jaipur-pushkar",
    slug: "royal-jaipur-ajmer-pushkar",
    titleEn: "Jaipur, Ajmer Sharif & Pushkar Retreat",
    titleHi: "जयपुर, अजमेर शरीफ एवं पुष्कर दर्शन",
    category: "RAJASTHAN",
    durationDays: 3,
    durationNights: 2,
    startingCity: "Jaipur",
    destinations: "Jaipur • Ajmer • Pushkar • Jaipur",
    summaryEn: "Discover Jaipur's forts and palaces alongside Ajmer Sharif Dargah, Pushkar Lake, and Brahma Temple.",
    summaryHi: "जयपुर के ऐतिहासिक किलों और महलों के साथ अजमेर शरीफ दरगाह, पुष्कर सरोवर व ब्रह्मा मंदिर की संपूर्ण यात्रा।",
    highlights: ["Amber Fort & Hawa Mahal", "Ajmer Sharif Dargah", "Pushkar Lake & Brahma Temple"],
    inclusions: ["Private AC cab for all transfers & sightseeing", "24×7 support"],
    exclusions: ["Toll, parking & permits (at actuals)", "Monument tickets & meals", "Hotels (on request)"],
    itinerary: [
      { day: 1, titleEn: "Jaipur Heritage Sightseeing", titleHi: "जयपुर विरासत दर्शन", descEn: "Amber Fort, Jal Mahal, Hawa Mahal, City Palace, and Jantar Mantar.", descHi: "आमेर किला, जल महल, हवा महल, सिटी पैलेस।" },
      { day: 2, titleEn: "Jaipur to Ajmer & Pushkar", titleHi: "जयपुर से अजमेर एवं पुष्कर", descEn: "Ajmer Sharif visit followed by Pushkar Lake & Brahma Temple.", descHi: "अजमेर शरीफ व पुष्कर दर्शन।" },
      { day: 3, titleEn: "Return & Departure", titleHi: "वापसी एवं प्रस्थान", descEn: "Morning leisure and drop back in Jaipur.", descHi: "जयपुर वापसी एवं ड्रॉप।" },
    ],
    priceFrom: null,
    imageUrl: "/images/hero-amber.jpg",
    isFeatured: true,
    metaTitle: null,
    metaDesc: null,
  },
  {
    id: "pkg-udaipur",
    slug: "udaipur-mount-abu-heritage",
    titleEn: "Udaipur Lakes & Mount Abu Getaway",
    titleHi: "उदयपुर झील नगरी एवं माउंट आबू यात्रा",
    category: "RAJASTHAN",
    durationDays: 4,
    durationNights: 3,
    startingCity: "Jaipur",
    destinations: "Jaipur • Chittorgarh • Udaipur • Mount Abu",
    summaryEn: "Experience the royal palaces of Udaipur, Chittorgarh Fort en route, and cool Aravalli hill retreat of Mount Abu.",
    summaryHi: "चित्तौड़गढ़ किला, उदयपुर के महल और माउंट आबू का मनमोहक टूर।",
    highlights: ["Chittorgarh Fort Stop", "Lake Pichola & City Palace", "Dilwara Temples & Nakki Lake"],
    inclusions: ["Dedicated AC vehicle & highway chauffeur", "24×7 coordination desk"],
    exclusions: ["Toll, parking & permits (at actuals)", "Entry tickets & boat rides", "Hotels & meals"],
    itinerary: [
      { day: 1, titleEn: "Jaipur to Udaipur", titleHi: "जयपुर से उदयपुर", descEn: "Drive via Chittorgarh Fort to Udaipur.", descHi: "चित्तौड़गढ़ होते हुए उदयपुर।" },
      { day: 2, titleEn: "Udaipur Sightseeing", titleHi: "उदयपुर दर्शन", descEn: "City Palace, Jagdish Temple, Lake Pichola.", descHi: "सिटी पैलेस व पिछोला झील।" },
      { day: 3, titleEn: "Mount Abu", titleHi: "माउंट आबू", descEn: "Dilwara Temples, Nakki Lake, Sunset Point.", descHi: "दिलवाड़ा मंदिर व नक्की झील।" },
      { day: 4, titleEn: "Return Journey", titleHi: "वापसी यात्रा", descEn: "Drop at Jaipur or Udaipur airport/station.", descHi: "जयपुर/उदयपुर ड्रॉप।" },
    ],
    priceFrom: null,
    imageUrl: "/images/dest-udaipur.jpg",
    isFeatured: true,
    metaTitle: null,
    metaDesc: null,
  },
  {
    id: "pkg-jaisalmer",
    slug: "jodhpur-jaisalmer-golden-desert",
    titleEn: "Jodhpur & Jaisalmer Golden Desert Circuit",
    titleHi: "जोधपुर एवं जैसलमेर स्वर्ण मरुस्थल यात्रा",
    category: "RAJASTHAN",
    durationDays: 5,
    durationNights: 4,
    startingCity: "Jaipur",
    destinations: "Jaipur • Jodhpur • Jaisalmer • Sam Dunes",
    summaryEn: "Blue City and Golden City heritage forts, carved havelis, and Sam Sand Dunes desert charm.",
    summaryHi: "जोधपुर और जैसलमेर के भव्य किले, हवेलियाँ और सम सैंड ड्यून्स।",
    highlights: ["Mehrangarh Fort", "Jaisalmer Sonar Qila", "Sam Sand Dunes"],
    inclusions: ["Private AC vehicle", "Experienced desert highway driver"],
    exclusions: ["Toll & parking (actuals)", "Desert camp & tickets", "Hotels & meals"],
    itinerary: [
      { day: 1, titleEn: "Jaipur to Jodhpur", titleHi: "जयपुर से जोधपुर", descEn: "Drive to Jodhpur.", descHi: "जोधपुर आगमन।" },
      { day: 2, titleEn: "Jodhpur to Jaisalmer", titleHi: "जोधपुर से जैसलमेर", descEn: "Mehrangarh Fort & drive to Jaisalmer.", descHi: "मेहरानगढ़ किला व जैसलमेर प्रस्थान।" },
      { day: 3, titleEn: "Jaisalmer City", titleHi: "जैसलमेर दर्शन", descEn: "Sonar Qila & Patwon Ki Haveli.", descHi: "सोनार किला व हवेलियाँ।" },
      { day: 4, titleEn: "Sam Sand Dunes", titleHi: "सम सैंड ड्यून्स", descEn: "Desert sunset experience.", descHi: "सूर्यास्त अनुभव।" },
      { day: 5, titleEn: "Return", titleHi: "वापसी", descEn: "Return to Jaipur/Jodhpur.", descHi: "वापसी यात्रा।" },
    ],
    priceFrom: null,
    imageUrl: "/images/dest-jaisalmer.jpg",
    isFeatured: true,
    metaTitle: null,
    metaDesc: null,
  },
  {
    id: "pkg-golden-triangle",
    slug: "golden-triangle-delhi-agra-jaipur",
    titleEn: "Golden Triangle: Delhi, Agra & Jaipur",
    titleHi: "गोल्डन ट्रायंगल: दिल्ली, आगरा एवं जयपुर",
    category: "ALL_INDIA",
    durationDays: 5,
    durationNights: 4,
    startingCity: "Jaipur / Delhi",
    destinations: "Delhi • Agra • Fatehpur Sikri • Jaipur",
    summaryEn: "India's classic circuit connecting Delhi, the Taj Mahal in Agra, and royal Pink City Jaipur.",
    summaryHi: "दिल्ली, आगरा (ताज महल) और जयपुर की प्रसिद्ध गोल्डन ट्रायंगल यात्रा।",
    highlights: ["Taj Mahal Sunrise", "Fatehpur Sikri", "Amber Fort & Pink City"],
    inclusions: ["Private AC cab across all 3 cities", "24×7 travel desk support"],
    exclusions: ["Tolls & interstate permits (actuals)", "Monument tickets & hotels"],
    itinerary: [
      { day: 1, titleEn: "Delhi Sightseeing", titleHi: "दिल्ली दर्शन", descEn: "India Gate, Qutub Minar, Lotus Temple.", descHi: "दिल्ली प्रमुख स्थल।" },
      { day: 2, titleEn: "Delhi to Agra", titleHi: "दिल्ली से आगरा", descEn: "Agra Fort & Mehtab Bagh.", descHi: "आगरा किला व मेहताब बाग।" },
      { day: 3, titleEn: "Taj Mahal & Jaipur", titleHi: "ताज महल व जयपुर", descEn: "Taj sunrise, Fatehpur Sikri, drive to Jaipur.", descHi: "ताज महल व जयपुर प्रस्थान।" },
      { day: 4, titleEn: "Jaipur Tour", titleHi: "जयपुर दर्शन", descEn: "Amber Fort, Hawa Mahal, City Palace.", descHi: "जयपुर विरासत भ्रमण।" },
      { day: 5, titleEn: "Departure", titleHi: "प्रस्थान", descEn: "Airport / station transfer.", descHi: "एयरपोर्ट/स्टेशन ड्रॉप।" },
    ],
    priceFrom: null,
    imageUrl: "/images/dest-india-tour.jpg",
    isFeatured: true,
    metaTitle: null,
    metaDesc: null,
  },
];

export async function getPublicBanners(): Promise<BannerSlide[]> {
  try {
    const rows = await prisma.heroBanner.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    return rows;
  } catch {
    return [];
  }
}

export async function getPublicVehicleCategories(): Promise<PublicVehicleCategory[]> {
  try {
    const rows = await prisma.vehicleCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length === 0) return DEFAULT_CATEGORIES;
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      nameEn: r.nameEn,
      nameHi: r.nameHi,
      subtitleEn: r.subtitleEn,
      subtitleHi: r.subtitleHi,
      descriptionEn: r.descriptionEn,
      descriptionHi: r.descriptionHi,
      seatingLabel: r.seatingLabel,
      luggageLabel: r.luggageLabel,
      hasAc: r.hasAc,
      imageUrl: r.imageUrl,
      features: parseList(r.featuresJson),
      ratePerKm: r.ratePerKm ? Number(r.ratePerKm) : null,
      minKmPerDay: r.minKmPerDay,
      driverAllowancePerDay: r.driverAllowancePerDay ? Number(r.driverAllowancePerDay) : null,
      nightCharge: r.nightCharge ? Number(r.nightCharge) : null,
      airportBaseFare: r.airportBaseFare ? Number(r.airportBaseFare) : null,
      localPackage8h80km: r.localPackage8h80km ? Number(r.localPackage8h80km) : null,
    }));
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export async function getPublicPackages(category?: string): Promise<PublicPackage[]> {
  try {
    const where: Record<string, unknown> = { isActive: true };
    if (category && ["DHARMIK_YATRA", "RAJASTHAN", "ALL_INDIA"].includes(category)) {
      where.category = category;
    }
    const rows = await prisma.package.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    });
    if (rows.length === 0 && !category) return DEFAULT_PACKAGES;
    return rows.map((p) => ({
      id: p.id,
      slug: p.slug,
      titleEn: p.titleEn,
      titleHi: p.titleHi,
      category: p.category as PublicPackage["category"],
      durationDays: p.durationDays,
      durationNights: p.durationNights,
      startingCity: p.startingCity,
      destinations: p.destinations,
      summaryEn: p.summaryEn,
      summaryHi: p.summaryHi,
      highlights: parseList(p.highlightsJson),
      inclusions: parseList(p.inclusionsJson),
      exclusions: parseList(p.exclusionsJson),
      itinerary: parseItinerary(p.itineraryJson),
      priceFrom: p.priceFrom ? Number(p.priceFrom) : null,
      imageUrl: p.imageUrl,
      isFeatured: p.isFeatured,
      metaTitle: p.metaTitle,
      metaDesc: p.metaDesc,
    }));
  } catch {
    return category ? DEFAULT_PACKAGES.filter((p) => p.category === category) : DEFAULT_PACKAGES;
  }
}

export async function getPublicPackageBySlug(slug: string): Promise<PublicPackage | null> {
  try {
    const p = await prisma.package.findUnique({ where: { slug } });
    if (p && p.isActive) {
      return {
        id: p.id,
        slug: p.slug,
        titleEn: p.titleEn,
        titleHi: p.titleHi,
        category: p.category as PublicPackage["category"],
        durationDays: p.durationDays,
        durationNights: p.durationNights,
        startingCity: p.startingCity,
        destinations: p.destinations,
        summaryEn: p.summaryEn,
        summaryHi: p.summaryHi,
        highlights: parseList(p.highlightsJson),
        inclusions: parseList(p.inclusionsJson),
        exclusions: parseList(p.exclusionsJson),
        itinerary: parseItinerary(p.itineraryJson),
        priceFrom: p.priceFrom ? Number(p.priceFrom) : null,
        imageUrl: p.imageUrl,
        isFeatured: p.isFeatured,
        metaTitle: p.metaTitle,
        metaDesc: p.metaDesc,
      };
    }
  } catch {
    // Fall back to default structural catalog if DB unavailable
  }
  return DEFAULT_PACKAGES.find((x) => x.slug === slug) ?? null;
}

export async function getApprovedReviews() {
  try {
    return await prisma.review.findMany({
      where: { isApproved: true },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { user: { select: { name: true } }, package: { select: { titleEn: true } } },
    });
  } catch {
    return [];
  }
}

export async function getPublicFaqs() {
  try {
    const rows = await prisma.faq.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length > 0) return rows;
  } catch {
    // fallback below
  }
  return [
    {
      id: "faq-1",
      category: "booking",
      questionEn: "How do I book a cab or tour package with Razzpurohit Tours & Travels?",
      questionHi: "मैं रज़पुरोहित टूर्स एंड ट्रैवल्स के साथ कैब या टूर पैकेज कैसे बुक करूं?",
      answerEn:
        "Submit your travel details through any booking form on our website to receive an instant reference ID, then confirm on WhatsApp or call 9079053287.",
      answerHi: "वेबसाइट पर बुकिंग फॉर्म भरकर रेफरेंस आईडी पाएं और व्हाट्सएप या 9079053287 पर पुष्टि करें।",
      sortOrder: 1,
      isActive: true,
    },
    {
      id: "faq-2",
      category: "pricing",
      questionEn: "Are toll tax and parking included in cab fare estimates?",
      questionHi: "क्या टोल टैक्स और पार्किंग कैब किराये में शामिल होते हैं?",
      answerEn: "No. Toll tax, parking charges, and interstate entry permits are shown separately and billed at actuals.",
      answerHi: "नहीं। टोल टैक्स, पार्किंग और परमिट अलग से वास्तविक रसीद के अनुसार लिए जाते हैं।",
      sortOrder: 2,
      isActive: true,
    },
    {
      id: "faq-3",
      category: "services",
      questionEn: "Do you arrange Flight, Train, Bus, and Hotel bookings?",
      questionHi: "क्या आप फ्लाइट, ट्रेन, बस और होटल बुकिंग करते हैं?",
      answerEn:
        "Yes, submit an enquiry through our dedicated tabs. Our travel desk shares verified options and transparent quotes before booking.",
      answerHi: "जी हाँ, संबंधित पेज से इंक्वायरी भेजें और पारदर्शी कोटेशन प्राप्त करें।",
      sortOrder: 3,
      isActive: true,
    },
  ];
}

export async function getPublicGallery() {
  try {
    const rows = await prisma.galleryItem.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length > 0) return rows;
  } catch {
    // fallback below
  }
  return [
    { id: "g1", titleEn: "Hawa Mahal & Heritage Arrival", category: "jaipur", imageUrl: "/images/hero-jaipur.jpg", caption: "Golden hour in Pink City" },
    { id: "g2", titleEn: "Amber Fort Sunrise", category: "jaipur", imageUrl: "/images/hero-amber.jpg", caption: "Maota Lake & Aravalli hills" },
    { id: "g3", titleEn: "Dharmik Yatra", category: "dharmik", imageUrl: "/images/dest-dharmik.jpg", caption: "Evening temple darshan" },
    { id: "g4", titleEn: "Lake Pichola, Udaipur", category: "rajasthan", imageUrl: "/images/dest-udaipur.jpg", caption: "City of Lakes sunset" },
    { id: "g5", titleEn: "Jaisalmer Golden Fort", category: "rajasthan", imageUrl: "/images/dest-jaisalmer.jpg", caption: "Desert highway approach" },
    { id: "g6", titleEn: "Taj Mahal Sunrise", category: "all-india", imageUrl: "/images/dest-india-tour.jpg", caption: "Golden Triangle classic" },
  ];
}

export async function getPublicBlogs() {
  try {
    return await prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
    });
  } catch {
    return [];
  }
}
