import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PackageCategoryConst, UserRoleConst } from "../src/lib/domain-types";

const prisma = new PrismaClient();

function daysFromNow(offset: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d;
}

async function main() {
  console.log("Seeding Razzpurohit Tours & Travels DEMO database...");

  // 1. Demo Accounts (all roles ready to test!)
  const ownerEmail = process.env.SEED_OWNER_EMAIL || "owner@razzpurohittours.com";
  const ownerPass = await bcrypt.hash(process.env.SEED_OWNER_PASSWORD || "DemoOwner@2026", 12);
  const staffPass = await bcrypt.hash("DemoStaff@2026", 12);
  const customerPass = await bcrypt.hash("DemoUser@2026", 12);
  const driverPass = await bcrypt.hash("DemoDriver@2026", 12);

  const owner = await prisma.user.upsert({
    where: { email: ownerEmail },
    update: {},
    create: {
      role: UserRoleConst.OWNER,
      name: process.env.SEED_OWNER_NAME || "Razzpurohit Owner (Demo)",
      email: ownerEmail,
      phone: "9079053287",
      passwordHash: ownerPass,
      emailVerified: true,
      referralCode: "RPT-OWNER",
    },
  });

  const staff = await prisma.user.upsert({
    where: { email: "staff@razzpurohittours.com" },
    update: {},
    create: {
      role: UserRoleConst.STAFF,
      name: "Pooja Sharma (Staff Demo)",
      email: "staff@razzpurohittours.com",
      phone: "9079053288",
      passwordHash: staffPass,
      emailVerified: true,
      referralCode: "RPT-STAFF",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "demo.customer@razzpurohittours.com" },
    update: {},
    create: {
      role: UserRoleConst.CUSTOMER,
      name: "Rahul Agarwal (Demo Customer)",
      email: "demo.customer@razzpurohittours.com",
      phone: "9876543210",
      passwordHash: customerPass,
      emailVerified: true,
      referralCode: "RPT-RAHUL10",
    },
  });

  const customer2 = await prisma.user.upsert({
    where: { email: "priya.verma@razzpurohittours.com" },
    update: {},
    create: {
      role: UserRoleConst.CUSTOMER,
      name: "Priya Verma (Demo)",
      email: "priya.verma@razzpurohittours.com",
      phone: "9828112233",
      passwordHash: customerPass,
      emailVerified: true,
      referralCode: "RPT-PRIYA20",
      referredById: customer.id,
    },
  });

  const driverUser1 = await prisma.user.upsert({
    where: { email: "demo.driver@razzpurohittours.com" },
    update: {},
    create: {
      role: UserRoleConst.DRIVER,
      name: "Vikram Singh (Demo Driver)",
      email: "demo.driver@razzpurohittours.com",
      phone: "9829001122",
      passwordHash: driverPass,
      emailVerified: true,
    },
  });

  const driverUser2 = await prisma.user.upsert({
    where: { email: "driver2@razzpurohittours.com" },
    update: {},
    create: {
      role: UserRoleConst.DRIVER,
      name: "Mahesh Rathore (Demo Driver)",
      email: "driver2@razzpurohittours.com",
      phone: "9829003344",
      passwordHash: driverPass,
      emailVerified: true,
    },
  });

  // 2. Site Settings (GST enabled for PDF invoice demo)
  const settings = [
    { key: "brand_name", value: "Razzpurohit Tours & Travels", group: "brand" },
    { key: "tagline_en", value: "Your Journey, Our Responsibility", group: "brand" },
    { key: "tagline_hi", value: "Safar Aapka, Zimmedari Hamari", group: "brand" },
    { key: "phone", value: "9079053287", group: "contact" },
    { key: "whatsapp", value: "919079053287", group: "contact" },
    { key: "email", value: "bookings@razzpurohittours.com", group: "contact" },
    { key: "address", value: "MI Road, Near Panch Batti, Jaipur, Rajasthan 302001", group: "contact" },
    { key: "city", value: "Jaipur", group: "contact" },
    { key: "state", value: "Rajasthan", group: "contact" },
    { key: "hours", value: "24×7 Booking Support", group: "contact" },
    { key: "gst_enabled", value: "true", group: "tax" },
    { key: "gst_rate", value: "5", group: "tax" },
    { key: "gst_number", value: "08DEMO0000A1Z5", group: "tax" },
    { key: "legal_name", value: "Razzpurohit Tours & Travels", group: "tax" },
    { key: "advance_percent", value: "25", group: "payments" },
    {
      key: "seo_title",
      value: "Razzpurohit Tours & Travels | Jaipur Cab, Tour Packages & All India Taxi",
      group: "seo",
    },
    {
      key: "seo_description",
      value:
        "Book clean AC cabs, Jaipur Airport pickup & drop, outstation taxis, Dharmik Yatra, Rajasthan tours, and Flight, Train, Bus & Hotel enquiries across India. Call/WhatsApp 9079053287.",
      group: "seo",
    },
    {
      key: "map_embed_url",
      value: "https://www.google.com/maps?q=Jaipur,Rajasthan,India&output=embed",
      group: "contact",
    },
    { key: "social_instagram", value: "", group: "social" },
    { key: "social_facebook", value: "", group: "social" },
    { key: "social_youtube", value: "", group: "social" },
  ];

  for (const s of settings) {
    await prisma.siteSetting.upsert({ where: { key: s.key }, update: { value: s.value }, create: s });
  }

  // 3. Hero Banners
  if ((await prisma.heroBanner.count()) === 0) {
    await prisma.heroBanner.createMany({
      data: [
        {
          titleEn: "Your Journey, Our Responsibility",
          titleHi: "सफर आपका, ज़िम्मेदारी हमारी",
          subtitleEn:
            "All India Taxi, Jaipur Airport Pickup & Drop, Dharmik Yatra, Rajasthan Tours & Complete Travel Desk — 24×7 support.",
          subtitleHi:
            "ऑल इंडिया टैक्सी, जयपुर एयरपोर्ट पिकअप और ड्रॉप, धार्मिक यात्रा, राजस्थान टूर पैकेज एवं संपूर्ण ट्रैवल सेवाएं — 24×7 सहायता।",
          imageUrl: "/images/hero-jaipur.jpg",
          ctaLabelEn: "Book a Journey",
          ctaLabelHi: "यात्रा बुक करें",
          ctaHref: "#booking-desk",
          sortOrder: 1,
        },
        {
          titleEn: "Sacred Dharmik Yatra & Heritage Tours",
          titleHi: "पावन धार्मिक यात्रा एवं विरासत दर्शन",
          subtitleEn:
            "Comfortable family pilgrimages and curated Rajasthan circuits starting from Jaipur with experienced chauffeurs.",
          subtitleHi:
            "जयपुर से अनुभवी ड्राइवरों के साथ आरामदायक पारिवारिक तीर्थ यात्रा और राजस्थान दर्शन पैकेज।",
          imageUrl: "/images/hero-amber.jpg",
          ctaLabelEn: "Explore Packages",
          ctaLabelHi: "पैकेज देखें",
          ctaHref: "/packages",
          sortOrder: 2,
        },
        {
          titleEn: "Clean Vehicles. Professional Service. Pan-India.",
          titleHi: "स्वच्छ वाहन। विश्वसनीय सेवा। संपूर्ण भारत में।",
          subtitleEn:
            "Sedan, SUV & Tempo Traveller options for airport transfers, weddings, corporate travel, and outstation routes.",
          subtitleHi:
            "एयरपोर्ट ट्रांसफर, विवाह समारोह, कॉर्पोरेट यात्रा और आउटस्टेशन रूट के लिए सेडान, एसयूवी व टेम्पो ट्रैवलर।",
          imageUrl: "/images/hero-desert.jpg",
          ctaLabelEn: "View Our Fleet",
          ctaLabelHi: "हमारे वाहन देखें",
          ctaHref: "/vehicles",
          sortOrder: 3,
        },
      ],
    });
  }

  // 4. Vehicle Categories WITH DEMO RATES (editable in Admin -> Fleet / Fares!)
  const categoriesData = [
    {
      slug: "hatchback",
      nameEn: "Compact Hatchback",
      nameHi: "कॉम्पैक्ट हैचबैक",
      subtitleEn: "Affordable city rides & short airport transfers",
      subtitleHi: "किफायती शहर और एयरपोर्ट यात्रा के लिए उपयुक्त",
      descriptionEn:
        "Clean, fuel-efficient 4-seater AC hatchback cabs (WagonR / Swift class) ideal for budget city rides, solo travellers, and quick Jaipur Airport pickups.",
      descriptionHi:
        "किफायती शहर सफर, एकल यात्रा और जयपुर एयरपोर्ट पिकअप के लिए स्वच्छ एसी 4-सीटर हैचबैक।",
      seatingLabel: "4 Passengers + Driver",
      luggageLabel: "1–2 Small/Medium Bags",
      hasAc: true,
      imageUrl: "/images/hero-jaipur.jpg",
      featuresJson: JSON.stringify([
        "Air Conditioned",
        "Budget Friendly",
        "Sanitized Interiors",
        "Easy City Navigation",
        "24×7 Support",
      ]),
      ratePerKm: 9,
      minKmPerDay: 250,
      driverAllowancePerDay: 250,
      nightCharge: 200,
      nightStartHour: 22,
      nightEndHour: 6,
      airportBaseFare: 549,
      localPackage8h80km: 1599,
      sortOrder: 0,
    },
    {
      slug: "sedan",
      nameEn: "Executive Sedan",
      nameHi: "एग्ज़ीक्यूटिव सेडान",
      subtitleEn: "Ideal for couples, solo & business trips",
      subtitleHi: "कपल्स, एकल और बिज़नेस यात्रा के लिए उपयुक्त",
      descriptionEn:
        "Clean, air-conditioned 4-seater sedan cabs (Dzire / Etios class) suitable for Jaipur Airport transfers, local sightseeing, and highway journeys across India.",
      descriptionHi:
        "जयपुर एयरपोर्ट ट्रांसफर, लोकल साइटसीइंग और हाईवे यात्रा के लिए स्वच्छ एसी 4-सीटर सेडान।",
      seatingLabel: "4 Passengers + Driver",
      luggageLabel: "2–3 Medium Bags",
      hasAc: true,
      imageUrl: "/images/vehicle-sedan.jpg",
      featuresJson: JSON.stringify([
        "Air Conditioned",
        "Sanitized Interiors",
        "Experienced Chauffeur",
        "Ample Boot Space",
        "24×7 Support",
      ]),
      ratePerKm: 11,
      minKmPerDay: 250,
      driverAllowancePerDay: 300,
      nightCharge: 250,
      nightStartHour: 22,
      nightEndHour: 6,
      airportBaseFare: 699,
      localPackage8h80km: 1999,
      sortOrder: 1,
    },
    {
      slug: "suv",
      nameEn: "Premium SUV / MPV",
      nameHi: "प्रीमियम एसयूवी / एमपीवी",
      subtitleEn: "Spacious comfort for families & long outstation trips",
      subtitleHi: "परिवार और लंबी आउटस्टेशन यात्रा के लिए आरामदायक",
      descriptionEn:
        "Spacious 6–7 seater AC SUVs (Innova Crysta / Ertiga class) designed for multi-city Rajasthan tours, Dharmik Yatras, and generous luggage capacity.",
      descriptionHi:
        "राजस्थान टूर, धार्मिक यात्रा और पारिवारिक भ्रमण के लिए अधिक लेगरूम व लगेज स्पेस वाली 6–7 सीटर एसी एसयूवी।",
      seatingLabel: "6–7 Passengers + Driver",
      luggageLabel: "4–5 Large Bags",
      hasAc: true,
      imageUrl: "/images/vehicle-suv.jpg",
      featuresJson: JSON.stringify([
        "Dual-Zone AC",
        "Captain/Bench Seating",
        "Pushback Comfort",
        "Carrier Available on Request",
        "Highway Experienced Driver",
      ]),
      ratePerKm: 16,
      minKmPerDay: 250,
      driverAllowancePerDay: 350,
      nightCharge: 350,
      nightStartHour: 22,
      nightEndHour: 6,
      airportBaseFare: 1099,
      localPackage8h80km: 2799,
      sortOrder: 2,
    },
    {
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
      featuresJson: JSON.stringify([
        "Pushback Maharaja Seats",
        "Rear & Overhead Luggage",
        "Charging Points",
        "First-Aid Kit",
        "Dedicated Tour Driver",
      ]),
      ratePerKm: 24,
      minKmPerDay: 250,
      driverAllowancePerDay: 500,
      nightCharge: 500,
      nightStartHour: 22,
      nightEndHour: 6,
      airportBaseFare: 2499,
      localPackage8h80km: 4999,
      sortOrder: 3,
    },
    {
      slug: "mini-bus",
      nameEn: "Mini Tourist Bus (27–35 Seater)",
      nameHi: "मिनी टूरिस्ट बस (27–35 सीटर)",
      subtitleEn: "Ideal for weddings, school trips & large family yatras",
      subtitleHi: "शादी समारोह, स्कूल ट्रिप और बड़ी पारिवारिक यात्रा के लिए श्रेष्ठ",
      descriptionEn:
        "Spacious 27 to 35 seater AC deluxe mini coach buses with 2×2 pushback seats, luggage bay, and experienced commercial drivers for Rajasthan & All India tours.",
      descriptionHi:
        "पुशबैक सीटों, लगेज स्पेस और अनुभवी ड्राइवरों के साथ 27–35 सीटर एसी डीलक्स मिनी टूरिस्ट बस।",
      seatingLabel: "27–35 Passengers + Driver",
      luggageLabel: "Dedicated Luggage Bay",
      hasAc: true,
      imageUrl: "/images/vehicle-luxury-bus.jpg",
      featuresJson: JSON.stringify([
        "2×2 Pushback Seats",
        "High-Power Roof AC",
        "Mic & Music System",
        "Curtains & Reading Lamps",
        "First-Aid & Fire Safety",
      ]),
      ratePerKm: 38,
      minKmPerDay: 250,
      driverAllowancePerDay: 700,
      nightCharge: 700,
      nightStartHour: 22,
      nightEndHour: 6,
      airportBaseFare: 4999,
      localPackage8h80km: 8999,
      sortOrder: 4,
    },
    {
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
      featuresJson: JSON.stringify([
        "Air Suspension Comfort",
        "Reclining Luxury Seats",
        "USB Charging & PA System",
        "Undercarriage Luggage Bay",
        "Dual Crew on Long Routes",
      ]),
      ratePerKm: 55,
      minKmPerDay: 250,
      driverAllowancePerDay: 1000,
      nightCharge: 1000,
      nightStartHour: 22,
      nightEndHour: 6,
      airportBaseFare: 7999,
      localPackage8h80km: 14999,
      sortOrder: 5,
    },
  ];

  const catMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const saved = await prisma.vehicleCategory.upsert({
      where: { slug: cat.slug },
      update: {
        ratePerKm: cat.ratePerKm,
        minKmPerDay: cat.minKmPerDay,
        driverAllowancePerDay: cat.driverAllowancePerDay,
        nightCharge: cat.nightCharge,
        airportBaseFare: cat.airportBaseFare,
        localPackage8h80km: cat.localPackage8h80km,
        imageUrl: cat.imageUrl,
      },
      create: cat,
    });
    catMap[cat.slug] = saved.id;
  }

  // 5. Demo Fleet Vehicles (2 with expiring docs to demonstrate 30-day Expiry Alerts!)
  const vehicle1 = await prisma.vehicle.upsert({
    where: { registrationNo: "RJ-14-TE-2041" },
    update: {},
    create: {
      registrationNo: "RJ-14-TE-2041",
      model: "Swift Dzire Tour S",
      brand: "Maruti Suzuki",
      year: 2024,
      color: "Pearl White",
      fuelType: "CNG/Petrol",
      seatingCapacity: 4,
      categoryId: catMap.sedan,
      status: "AVAILABLE",
      rcNumber: "RC-RJ14-2041",
      rcExpiry: daysFromNow(520),
      insuranceNumber: "INS-88412",
      insuranceExpiry: daysFromNow(18), // ALERT: expiring soon!
      permitNumber: "PRM-RJ-901",
      permitExpiry: daysFromNow(240),
      fitnessExpiry: daysFromNow(310),
      imageUrl: "/images/vehicle-sedan.jpg",
    },
  });

  const vehicle2 = await prisma.vehicle.upsert({
    where: { registrationNo: "RJ-14-UA-7789" },
    update: {},
    create: {
      registrationNo: "RJ-14-UA-7789",
      model: "Innova Crysta GX",
      brand: "Toyota",
      year: 2023,
      color: "Super White",
      fuelType: "Diesel",
      seatingCapacity: 7,
      categoryId: catMap.suv,
      status: "ON_TRIP",
      rcNumber: "RC-RJ14-7789",
      rcExpiry: daysFromNow(600),
      insuranceNumber: "INS-77890",
      insuranceExpiry: daysFromNow(185),
      permitNumber: "PRM-AI-441",
      permitExpiry: daysFromNow(12), // ALERT: expiring soon!
      fitnessExpiry: daysFromNow(290),
      imageUrl: "/images/vehicle-suv.jpg",
    },
  });

  await prisma.vehicle.upsert({
    where: { registrationNo: "RJ-14-PA-9910" },
    update: {},
    create: {
      registrationNo: "RJ-14-PA-9910",
      model: "Force Urbania / Traveller 17S",
      brand: "Force Motors",
      year: 2024,
      color: "Ivory White",
      fuelType: "Diesel",
      seatingCapacity: 17,
      categoryId: catMap["tempo-traveller"],
      status: "AVAILABLE",
      rcNumber: "RC-RJ14-9910",
      rcExpiry: daysFromNow(700),
      insuranceNumber: "INS-99102",
      insuranceExpiry: daysFromNow(210),
      permitNumber: "PRM-AI-812",
      permitExpiry: daysFromNow(150),
      fitnessExpiry: daysFromNow(360),
      imageUrl: "/images/vehicle-tempo.jpg",
    },
  });

  await prisma.vehicle.upsert({
    where: { registrationNo: "RJ-14-CB-1102" },
    update: {},
    create: {
      registrationNo: "RJ-14-CB-1102",
      model: "Maruti WagonR Tour H3",
      brand: "Maruti Suzuki",
      year: 2024,
      color: "Solid White",
      fuelType: "CNG/Petrol",
      seatingCapacity: 4,
      categoryId: catMap.hatchback,
      status: "AVAILABLE",
      rcNumber: "RC-RJ14-1102",
      rcExpiry: daysFromNow(620),
      insuranceNumber: "INS-11029",
      insuranceExpiry: daysFromNow(280),
      permitNumber: "PRM-RJ-112",
      permitExpiry: daysFromNow(300),
      fitnessExpiry: daysFromNow(360),
      imageUrl: "/images/hero-jaipur.jpg",
    },
  });

  await prisma.vehicle.upsert({
    where: { registrationNo: "RJ-14-PA-4520" },
    update: {},
    create: {
      registrationNo: "RJ-14-PA-4520",
      model: "SML Isuzu Executive Coach 31S",
      brand: "SML Isuzu",
      year: 2024,
      color: "Pearl White",
      fuelType: "Diesel",
      seatingCapacity: 31,
      categoryId: catMap["mini-bus"],
      status: "AVAILABLE",
      rcNumber: "RC-RJ14-4520",
      rcExpiry: daysFromNow(540),
      insuranceNumber: "INS-45201",
      insuranceExpiry: daysFromNow(190),
      permitNumber: "PRM-AI-452",
      permitExpiry: daysFromNow(210),
      fitnessExpiry: daysFromNow(300),
      imageUrl: "/images/vehicle-luxury-bus.jpg",
    },
  });

  await prisma.vehicle.upsert({
    where: { registrationNo: "RJ-14-PB-9001" },
    update: {},
    create: {
      registrationNo: "RJ-14-PB-9001",
      model: "Volvo / BharatBenz Luxury Coach 49S",
      brand: "BharatBenz",
      year: 2025,
      color: "Royal White & Gold",
      fuelType: "Diesel",
      seatingCapacity: 49,
      categoryId: catMap["luxury-bus"],
      status: "AVAILABLE",
      rcNumber: "RC-RJ14-9001",
      rcExpiry: daysFromNow(720),
      insuranceNumber: "INS-90011",
      insuranceExpiry: daysFromNow(340),
      permitNumber: "PRM-AI-900",
      permitExpiry: daysFromNow(320),
      fitnessExpiry: daysFromNow(400),
      imageUrl: "/images/vehicle-luxury-bus.jpg",
    },
  });

  // 6. Demo Drivers
  const driver1 = await prisma.driver.upsert({
    where: { userId: driverUser1.id },
    update: {},
    create: {
      userId: driverUser1.id,
      licenseNumber: "RJ14-2019004521",
      licenseExpiry: daysFromNow(22), // ALERT: expiring soon!
      badgeNumber: "JPR-4521",
      address: "Vaishali Nagar, Jaipur",
      emergencyContact: "9829009988",
      languages: "Hindi, English, Rajasthani",
      status: "AVAILABLE",
    },
  });

  const driver2 = await prisma.driver.upsert({
    where: { userId: driverUser2.id },
    update: {},
    create: {
      userId: driverUser2.id,
      licenseNumber: "RJ14-2018008811",
      licenseExpiry: daysFromNow(400),
      badgeNumber: "JPR-8811",
      address: "Malviya Nagar, Jaipur",
      emergencyContact: "9829007766",
      languages: "Hindi, Marwari",
      status: "ON_TRIP",
    },
  });

  // 7. Tour Packages WITH DEMO INDICATIVE PRICES
  const packagesData = [
    {
      slug: "khatu-shyam-salasar-balaji-yatra",
      titleEn: "Khatu Shyam Ji & Salasar Balaji Yatra",
      titleHi: "खाटू श्याम जी एवं सालासर बालाजी यात्रा",
      category: PackageCategoryConst.DHARMIK_YATRA,
      durationDays: 2,
      durationNights: 1,
      startingCity: "Jaipur",
      destinations: "Jaipur • Khatu Shyam Ji • Salasar Balaji • Jaipur",
      summaryEn:
        "A serene spiritual circuit from Jaipur covering Shri Khatu Shyam Ji Dham and Salasar Balaji Temple with flexible darshan timings and private AC vehicle.",
      summaryHi:
        "जयपुर से निजी एसी वाहन और लचीले दर्शन समय के साथ श्री खाटू श्याम जी धाम व सालासर बालाजी की पावन यात्रा।",
      highlightsJson: JSON.stringify([
        "Private AC Sedan / SUV / Tempo Traveller",
        "Doorstep Pickup & Drop in Jaipur",
        "Flexible Darshan & Aarti Timings",
        "Optional Hotel Stay Assistance",
      ]),
      inclusionsJson: JSON.stringify([
        "Dedicated AC vehicle with experienced chauffeur",
        "Pickup & drop from Jaipur hotel/airport/railway station",
        "24×7 phone & WhatsApp assistance",
      ]),
      exclusionsJson: JSON.stringify([
        "Toll, parking & state permit charges (billed at actuals)",
        "VIP darshan passes, meals & personal expenses",
        "Accommodation (available on request)",
      ]),
      itineraryJson: JSON.stringify([
        {
          day: 1,
          titleEn: "Jaipur to Khatu Shyam Ji & Salasar Balaji",
          titleHi: "जयपुर से खाटू श्याम जी व सालासर बालाजी",
          descEn:
            "Morning pickup from Jaipur. Drive to Khatu Shyam Ji for darshan and rituals. Proceed to Salasar Balaji Dham for evening aarti and overnight stay.",
          descHi:
            "सुबह जयपुर से प्रस्थान। खाटू श्याम जी दर्शन के पश्चात सालासर बालाजी धाम में संध्या आरती व रात्रि विश्राम।",
        },
        {
          day: 2,
          titleEn: "Morning Darshan & Return to Jaipur",
          titleHi: "प्रातः दर्शन एवं जयपुर वापसी",
          descEn:
            "Early morning prayers at Salasar Balaji. Optional stop at Rani Sati Dadi Temple (Jhunjhunu) or Jeen Mata Temple before comfortable drop back in Jaipur.",
          descHi:
            "प्रातः दर्शन के बाद वैकल्पिक रूप से जीण माता मंदिर या रानी सती दादी मंदिर के दर्शन करते हुए जयपुर वापसी।",
        },
      ]),
      priceFrom: 3499,
      imageUrl: "/images/dest-dharmik.jpg",
      isFeatured: true,
      sortOrder: 1,
    },
    {
      slug: "royal-jaipur-ajmer-pushkar",
      titleEn: "Jaipur, Ajmer Sharif & Pushkar Retreat",
      titleHi: "जयपुर, अजमेर शरीफ एवं पुष्कर दर्शन",
      category: PackageCategoryConst.RAJASTHAN,
      durationDays: 3,
      durationNights: 2,
      startingCity: "Jaipur",
      destinations: "Jaipur • Ajmer • Pushkar • Jaipur",
      summaryEn:
        "Discover Jaipur's iconic forts and palaces alongside the spiritual serenity of Ajmer Sharif Dargah, Pushkar Lake, and Brahma Temple.",
      summaryHi:
        "जयपुर के ऐतिहासिक किलों और महलों के साथ अजमेर शरीफ दरगाह, पुष्कर सरोवर व ब्रह्मा मंदिर की संपूर्ण यात्रा।",
      highlightsJson: JSON.stringify([
        "Amber Fort, Hawa Mahal & City Palace",
        "Ajmer Sharif Dargah & Ana Sagar Lake",
        "Pushkar Lake & Sacred Brahma Temple",
        "Private chauffeur-driven comfort",
      ]),
      inclusionsJson: JSON.stringify([
        "Private AC cab for all sightseeing & transfers",
        "Jaipur Airport / Railway Station pickup & drop",
        "Experienced local Rajasthan driver",
      ]),
      exclusionsJson: JSON.stringify([
        "Toll, parking & state taxes (actuals)",
        "Monument entry tickets & guide fees",
        "Hotels & meals (can be arranged on quote)",
      ]),
      itineraryJson: JSON.stringify([
        { day: 1, titleEn: "Jaipur Heritage Sightseeing", titleHi: "जयपुर विरासत दर्शन", descEn: "Explore Amber Fort, Jal Mahal viewpoint, Hawa Mahal, City Palace, and Jantar Mantar.", descHi: "आमेर किला, जल महल, हवा महल, सिटी पैलेस और जंतर-मंतर का भ्रमण।" },
        { day: 2, titleEn: "Jaipur to Ajmer & Pushkar", titleHi: "जयपुर से अजमेर एवं पुष्कर", descEn: "Drive to Ajmer Sharif Dargah, then Pushkar for Brahma Temple & sunset at the ghats.", descHi: "अजमेर शरीफ दरगाह व पुष्कर ब्रह्मा मंदिर दर्शन।" },
        { day: 3, titleEn: "Return to Jaipur & Departure", titleHi: "जयपुर वापसी एवं प्रस्थान", descEn: "Leisurely morning in Pushkar, return drive to Jaipur with optional Nahargarh Fort visit.", descHi: "पुष्कर भ्रमण के बाद जयपुर वापसी।" },
      ]),
      priceFrom: 5999,
      imageUrl: "/images/hero-amber.jpg",
      isFeatured: true,
      sortOrder: 2,
    },
    {
      slug: "udaipur-mount-abu-heritage",
      titleEn: "Udaipur Lakes & Mount Abu Getaway",
      titleHi: "उदयपुर झील नगरी एवं माउंट आबू यात्रा",
      category: PackageCategoryConst.RAJASTHAN,
      durationDays: 4,
      durationNights: 3,
      startingCity: "Jaipur",
      destinations: "Jaipur • Chittorgarh • Udaipur • Mount Abu",
      summaryEn:
        "Experience the romantic palaces of Udaipur, historic Chittorgarh Fort en route, and the cool Aravalli hill retreat of Mount Abu.",
      summaryHi:
        "चित्तौड़गढ़ किला, झीलों की नगरी उदयपुर के महल और माउंट आबू का मनमोहक टूर।",
      highlightsJson: JSON.stringify([
        "En-route Chittorgarh Fort heritage stop",
        "City Palace & Lake Pichola sunset experience",
        "Dilwara Jain Temples & Nakki Lake, Mount Abu",
        "Customized family-paced schedule",
      ]),
      inclusionsJson: JSON.stringify([
        "Private AC cab with highway chauffeur",
        "Complete point-to-point sightseeing itinerary",
        "24×7 coordination desk",
      ]),
      exclusionsJson: JSON.stringify([
        "Tolls, parking & permit fees (actuals)",
        "Boat rides, entry tickets & meals",
        "Hotel bookings (available upon enquiry)",
      ]),
      itineraryJson: JSON.stringify([
        { day: 1, titleEn: "Jaipur to Udaipur via Chittorgarh", titleHi: "जयपुर से उदयपुर", descEn: "Scenic drive with optional stop at historic Chittorgarh Fort.", descHi: "चित्तौड़गढ़ किले के दर्शन सहित उदयपुर आगमन।" },
        { day: 2, titleEn: "Udaipur Royal Sightseeing", titleHi: "उदयपुर शाही दर्शन", descEn: "City Palace, Jagdish Temple, Saheliyon-ki-Bari, and Lake Pichola.", descHi: "सिटी पैलेस, जगदीश मंदिर और पिछोला झील।" },
        { day: 3, titleEn: "Udaipur to Mount Abu", titleHi: "उदयपुर से माउंट आबू", descEn: "Dilwara Temples, Nakki Lake, and Sunset Point.", descHi: "दिलवाड़ा मंदिर, नक्की झील व सनसेट पॉइंट।" },
        { day: 4, titleEn: "Mount Abu to Jaipur / Udaipur Drop", titleHi: "प्रस्थान एवं वापसी", descEn: "Morning visit to Guru Shikhar and return drive.", descHi: "गुरु शिखर दर्शन के बाद वापसी।" },
      ]),
      priceFrom: 9999,
      imageUrl: "/images/dest-udaipur.jpg",
      isFeatured: true,
      sortOrder: 3,
    },
    {
      slug: "jodhpur-jaisalmer-golden-desert",
      titleEn: "Jodhpur & Jaisalmer Golden Desert Circuit",
      titleHi: "जोधपुर एवं जैसलमेर स्वर्ण मरुस्थल यात्रा",
      category: PackageCategoryConst.RAJASTHAN,
      durationDays: 5,
      durationNights: 4,
      startingCity: "Jaipur",
      destinations: "Jaipur • Jodhpur • Jaisalmer • Sam Dunes",
      summaryEn:
        "Journey across the Blue City and the Golden City with majestic forts, intricately carved havelis, and Sam Sand Dunes desert charm.",
      summaryHi:
        "नीली नगरी जोधपुर और स्वर्ण नगरी जैसलमेर के भव्य किले, हवेलियाँ और सम सैंड ड्यून्स का शाही अनुभव।",
      highlightsJson: JSON.stringify([
        "Mehrangarh Fort & Umaid Bhawan viewpoint",
        "Jaisalmer Sonar Qila & Patwon Ki Haveli",
        "Sam Sand Dunes sunset experience",
        "Comfortable desert highway vehicle",
      ]),
      inclusionsJson: JSON.stringify(["Dedicated AC vehicle", "Experienced chauffeur", "Doorstep pickup & drop"]),
      exclusionsJson: JSON.stringify(["Toll, parking & state permits (actuals)", "Desert camp & tickets", "Hotels & meals"]),
      itineraryJson: JSON.stringify([
        { day: 1, titleEn: "Jaipur to Jodhpur", titleHi: "जयपुर से जोधपुर", descEn: "Drive to Jodhpur; Clock Tower market.", descHi: "जोधपुर आगमन व घंटाघर बाजार।" },
        { day: 2, titleEn: "Jodhpur Heritage & Jaisalmer", titleHi: "जोधपुर व जैसलमेर", descEn: "Mehrangarh Fort, Jaswant Thada & drive to Jaisalmer.", descHi: "मेहरानगढ़ किला व जैसलमेर प्रस्थान।" },
        { day: 3, titleEn: "Jaisalmer Sightseeing", titleHi: "जैसलमेर दर्शन", descEn: "Sonar Qila, Patwon Ki Haveli & Gadisar Lake.", descHi: "सोनार किला व गड़ीसर झील।" },
        { day: 4, titleEn: "Sam Sand Dunes", titleHi: "सम सैंड ड्यून्स", descEn: "Kuldhara village & golden desert sunset.", descHi: "कुलधरा ग्राम व सूर्यास्त।" },
        { day: 5, titleEn: "Return Journey", titleHi: "वापसी यात्रा", descEn: "Comfortable return to Jaipur / Jodhpur.", descHi: "सुखद वापसी।" },
      ]),
      priceFrom: 14999,
      imageUrl: "/images/dest-jaisalmer.jpg",
      isFeatured: true,
      sortOrder: 4,
    },
    {
      slug: "golden-triangle-delhi-agra-jaipur",
      titleEn: "Golden Triangle: Delhi, Agra & Jaipur",
      titleHi: "गोल्डन ट्रायंगल: दिल्ली, आगरा एवं जयपुर",
      category: PackageCategoryConst.ALL_INDIA,
      durationDays: 5,
      durationNights: 4,
      startingCity: "Jaipur / Delhi",
      destinations: "Delhi • Agra • Fatehpur Sikri • Jaipur",
      summaryEn:
        "India's most celebrated cultural circuit connecting Delhi, timeless Taj Mahal in Agra, and royal Pink City Jaipur.",
      summaryHi:
        "भारत का प्रसिद्ध गोल्डन ट्रायंगल टूर — दिल्ली, आगरा (ताज महल) और जयपुर।",
      highlightsJson: JSON.stringify([
        "Private AC cab across all 3 cities",
        "Taj Mahal & Agra Fort visit",
        "Fatehpur Sikri en-route stop",
        "Flexible pickup from Delhi or Jaipur Airport",
      ]),
      inclusionsJson: JSON.stringify(["Dedicated AC vehicle", "Inter-city transfers", "24×7 support"]),
      exclusionsJson: JSON.stringify(["Tolls & parking (actuals)", "Monument tickets & meals", "Hotels"]),
      itineraryJson: JSON.stringify([
        { day: 1, titleEn: "Delhi Local Tour", titleHi: "दिल्ली दर्शन", descEn: "India Gate, Qutub Minar, Lotus Temple.", descHi: "इंडिया गेट, कुतुब मीनार व लोटस टेम्पल।" },
        { day: 2, titleEn: "Delhi to Agra", titleHi: "दिल्ली से आगरा", descEn: "Agra Fort and Mehtab Bagh sunset.", descHi: "आगरा किला व मेहताब बाग।" },
        { day: 3, titleEn: "Taj Mahal & Drive to Jaipur", titleHi: "ताज महल व जयपुर", descEn: "Sunrise Taj Mahal, Fatehpur Sikri, arrive Jaipur.", descHi: "ताज महल सूर्योदय व जयपुर।" },
        { day: 4, titleEn: "Jaipur Sightseeing", titleHi: "जयपुर दर्शन", descEn: "Amber Fort, Hawa Mahal, City Palace.", descHi: "आमेर किला, हवा महल व सिटी पैलेस।" },
        { day: 5, titleEn: "Departure Drop", titleHi: "प्रस्थान", descEn: "Drop at Jaipur or Delhi Airport/Station.", descHi: "एयरपोर्ट/स्टेशन ड्रॉप।" },
      ]),
      priceFrom: 16500,
      imageUrl: "/images/dest-india-tour.jpg",
      isFeatured: true,
      sortOrder: 5,
    },
    {
      slug: "char-dham-yatra-custom",
      titleEn: "Char Dham & North India Pilgrimage",
      titleHi: "चार धाम एवं उत्तर भारत तीर्थ यात्रा",
      category: PackageCategoryConst.DHARMIK_YATRA,
      durationDays: 10,
      durationNights: 9,
      startingCity: "Jaipur / Haridwar",
      destinations: "Haridwar • Yamunotri • Gangotri • Kedarnath • Badrinath",
      summaryEn:
        "Thoughtfully paced family pilgrimage packages covering Haridwar, Rishikesh, and the sacred Himalayan Char Dham shrines.",
      summaryHi:
        "अनुभवी पहाड़ी ड्राइवरों के साथ हरिद्वार, ऋषिकेश एवं पावन चार धाम यात्रा।",
      highlightsJson: JSON.stringify([
        "Hill-experienced chauffeurs",
        "Elderly-friendly relaxed pacing",
        "Flight/Train/Hotel assistance",
        "24×7 ground coordination",
      ]),
      inclusionsJson: JSON.stringify(["Dedicated hill-ready vehicle", "Pickup & drop", "24×7 support"]),
      exclusionsJson: JSON.stringify(["Helicopter/pony/palki charges", "Tolls & hill permits", "Hotels & meals"]),
      itineraryJson: JSON.stringify([
        { day: 1, titleEn: "Jaipur to Haridwar", titleHi: "जयपुर से हरिद्वार", descEn: "Evening Ganga Aarti at Har Ki Pauri.", descHi: "हर की पौड़ी गंगा आरती।" },
        { day: 2, titleEn: "Haridwar to Barkot", titleHi: "बड़कोट प्रस्थान", descEn: "Himalayan foothills drive.", descHi: "बड़कोट आगमन।" },
        { day: 3, titleEn: "Yamunotri Darshan", titleHi: "यमुनोत्री दर्शन", descEn: "Trek/pony to Yamunotri Dham.", descHi: "यमुनोत्री धाम दर्शन।" },
        { day: 4, titleEn: "Barkot to Uttarkashi", titleHi: "उत्तरकाशी प्रस्थान", descEn: "Kashi Vishwanath Temple visit.", descHi: "काशी विश्वनाथ दर्शन।" },
        { day: 5, titleEn: "Gangotri Darshan", titleHi: "गंगोत्री दर्शन", descEn: "Sacred Gangotri Dham visit.", descHi: "गंगोत्री धाम।" },
        { day: 6, titleEn: "Uttarkashi to Guptkashi", titleHi: "गुप्तकाशी प्रस्थान", descEn: "Kedarnath valley drive.", descHi: "गुप्तकाशी आगमन।" },
        { day: 7, titleEn: "Kedarnath Dham", titleHi: "केदारनाथ धाम", descEn: "Darshan at Baba Kedarnath.", descHi: "केदारनाथ दर्शन।" },
        { day: 8, titleEn: "Return to Pipalkoti", titleHi: "पीपलकोटी विश्राम", descEn: "Descend and rest.", descHi: "विश्राम।" },
        { day: 9, titleEn: "Badrinath Darshan", titleHi: "बद्रीनाथ दर्शन", descEn: "Badrinath Temple & Mana Village.", descHi: "बद्रीनाथ व माणा गांव।" },
        { day: 10, titleEn: "Return to Haridwar / Jaipur", titleHi: "वापसी", descEn: "Scheduled departure drop.", descHi: "सुरक्षित वापसी।" },
      ]),
      priceFrom: 28000,
      imageUrl: "/images/dest-dharmik.jpg",
      isFeatured: false,
      sortOrder: 6,
    },
  ];

  const pkgMap: Record<string, string> = {};
  for (const pkg of packagesData) {
    const saved = await prisma.package.upsert({
      where: { slug: pkg.slug },
      update: { priceFrom: pkg.priceFrom, imageUrl: pkg.imageUrl },
      create: pkg,
    });
    pkgMap[pkg.slug] = saved.id;
  }

  // 8. Demo Coupons
  const coupon1 = await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      code: "WELCOME10",
      description: "Demo 10% off on first cab or tour booking (up to ₹1,000)",
      discountType: "PERCENT",
      discountValue: 10,
      minBookingAmount: 1500,
      maxDiscount: 1000,
      validFrom: daysFromNow(-30),
      validUntil: daysFromNow(180),
      usageLimit: 100,
      usedCount: 2,
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "JAIPUR500" },
    update: {},
    create: {
      code: "JAIPUR500",
      description: "Demo ₹500 flat discount on bookings above ₹3,000",
      discountType: "FLAT",
      discountValue: 500,
      minBookingAmount: 3000,
      validFrom: daysFromNow(-10),
      validUntil: daysFromNow(120),
      usageLimit: 50,
      usedCount: 1,
      isActive: true,
    },
  });

  // 9. Demo Bookings (every status + service type + assigned trips for Demo Driver & Customer!)
  const existingBookings = await prisma.booking.count();
  if (existingBookings === 0) {
    const b1 = await prisma.booking.create({
      data: {
        referenceId: "RPT-DEMO-1001",
        serviceType: "CAB",
        cabTripType: "ROUND_TRIP",
        status: "COMPLETED",
        paymentStatus: "PAID",
        userId: customer.id,
        vehicleCategoryId: catMap.sedan,
        driverId: driver1.id,
        vehicleId: vehicle1.id,
        couponId: coupon1.id,
        customerName: customer.name,
        customerPhone: "9876543210",
        customerEmail: customer.email,
        pickupLocation: "Jaipur International Airport (JAI)",
        dropLocation: "Ajmer Sharif & Pushkar",
        pickupDate: daysFromNow(-10),
        pickupTime: "08:00",
        returnDate: daysFromNow(-9),
        passengers: 3,
        luggage: 2,
        estimatedKm: 155,
        subtotalAmount: 6100,
        discountAmount: 610,
        gstRate: 5,
        gstAmount: 274.5,
        totalAmount: 5764.5,
        advanceAmount: 1441,
        paidAmount: 5764.5,
        startOdometer: 24100,
        endOdometer: 24432,
        startedAt: daysFromNow(-10),
        completedAt: daysFromNow(-9),
      },
    });

    const b2 = await prisma.booking.create({
      data: {
        referenceId: "RPT-DEMO-1002",
        serviceType: "TOUR",
        status: "CONFIRMED",
        paymentStatus: "PARTIAL",
        userId: customer.id,
        packageId: pkgMap["khatu-shyam-salasar-balaji-yatra"],
        driverId: driver1.id,
        vehicleId: vehicle2.id,
        customerName: customer.name,
        customerPhone: "9876543210",
        customerEmail: customer.email,
        pickupLocation: "Vaishali Nagar, Jaipur",
        dropLocation: "Khatu Shyam Ji & Salasar Balaji",
        pickupDate: daysFromNow(2),
        pickupTime: "06:00",
        returnDate: daysFromNow(3),
        passengers: 6,
        subtotalAmount: 7500,
        gstRate: 5,
        gstAmount: 375,
        totalAmount: 7875,
        advanceAmount: 2000,
        paidAmount: 2000,
        specialRequests: "Senior citizen travelling — please keep smooth morning pacing.",
      },
    });

    const b3 = await prisma.booking.create({
      data: {
        referenceId: "RPT-DEMO-1003",
        serviceType: "CAB",
        cabTripType: "AIRPORT",
        status: "CONFIRMED",
        paymentStatus: "PAID",
        userId: customer2.id,
        vehicleCategoryId: catMap.sedan,
        driverId: driver2.id,
        vehicleId: vehicle1.id,
        customerName: "Priya Verma (Demo)",
        customerPhone: "9828112233",
        customerEmail: customer2.email,
        pickupLocation: "Civil Lines, Jaipur",
        dropLocation: "Jaipur International Airport (JAI)",
        pickupDate: daysFromNow(1),
        pickupTime: "23:15",
        passengers: 2,
        luggage: 2,
        subtotalAmount: 949,
        gstRate: 5,
        gstAmount: 47.45,
        totalAmount: 996.45,
        advanceAmount: 996.45,
        paidAmount: 996.45,
      },
    });

    await prisma.booking.create({
      data: {
        referenceId: "RPT-DEMO-1004",
        serviceType: "TOUR",
        status: "COMPLETED",
        paymentStatus: "PAID",
        userId: customer2.id,
        packageId: pkgMap["royal-jaipur-ajmer-pushkar"],
        driverId: driver2.id,
        vehicleId: vehicle2.id,
        customerName: "Priya Verma (Demo)",
        customerPhone: "9828112233",
        customerEmail: customer2.email,
        pickupLocation: "Jaipur Railway Station",
        dropLocation: "Jaipur – Ajmer – Pushkar",
        pickupDate: daysFromNow(-18),
        returnDate: daysFromNow(-16),
        passengers: 5,
        subtotalAmount: 11200,
        gstRate: 5,
        gstAmount: 560,
        totalAmount: 11760,
        paidAmount: 11760,
        completedAt: daysFromNow(-16),
      },
    });

    await prisma.booking.createMany({
      data: [
        {
          referenceId: "RPT-DEMO-1005",
          serviceType: "FLIGHT",
          status: "NEW",
          paymentStatus: "QUOTE_PENDING",
          customerName: "Amit Kulkarni (Demo)",
          customerPhone: "9811223344",
          customerEmail: "amit.demo@example.com",
          pickupLocation: "Jaipur (JAI)",
          dropLocation: "Mumbai (BOM)",
          pickupDate: daysFromNow(14),
          passengers: 2,
          specialRequests: "Prefer morning direct flight.",
          metadataJson: JSON.stringify({ cabinClass: "Economy", tripMode: "One Way" }),
        },
        {
          referenceId: "RPT-DEMO-1006",
          serviceType: "HOTEL",
          status: "CONTACTED",
          paymentStatus: "QUOTE_PENDING",
          customerName: "Neha Jain (Demo)",
          customerPhone: "9829887766",
          pickupLocation: "Udaipur, Rajasthan",
          pickupDate: daysFromNow(20),
          returnDate: daysFromNow(23),
          passengers: 4,
          metadataJson: JSON.stringify({ rooms: 2, category: "4 Star Heritage" }),
        },
        {
          referenceId: "RPT-DEMO-1007",
          serviceType: "TRAIN",
          status: "NEW",
          paymentStatus: "QUOTE_PENDING",
          customerName: "Suresh Mehta (Demo)",
          customerPhone: "9414005566",
          pickupLocation: "Jaipur Junction (JP)",
          dropLocation: "Haridwar (HW)",
          pickupDate: daysFromNow(12),
          passengers: 3,
          metadataJson: JSON.stringify({ trainClass: "2A / 3A" }),
        },
        {
          referenceId: "RPT-DEMO-1008",
          serviceType: "BUS",
          status: "CANCELLED",
          paymentStatus: "REFUNDED",
          customerName: "Karan Joshi (Demo)",
          customerPhone: "9928004411",
          pickupLocation: "Jaipur",
          dropLocation: "Delhi",
          pickupDate: daysFromNow(-5),
          passengers: 2,
          cancellationRequested: true,
          cancellationReason: "Plan postponed (demo record)",
          cancelledAt: daysFromNow(-6),
        },
      ],
    });

    // Notes
    await prisma.bookingNote.createMany({
      data: [
        { bookingId: b1.id, authorId: staff.id, content: "Trip completed smoothly. Guest praised vehicle cleanliness.", isSystem: false },
        { bookingId: b2.id, authorId: owner.id, content: "Advance received. Assigned Vikram Singh & Innova Crysta.", isSystem: false },
        { bookingId: b3.id, authorId: staff.id, content: "Late-night airport drop confirmed with driver Mahesh.", isSystem: false },
      ],
    });

    // Payments
    await prisma.payment.createMany({
      data: [
        { bookingId: b1.id, amount: 5764.5, type: "FULL", status: "VERIFIED", method: "UPI (Demo)", notes: "Demo full settlement" },
        { bookingId: b2.id, amount: 2000, type: "ADVANCE", status: "VERIFIED", method: "UPI (Demo)", notes: "Demo 25% advance" },
        { bookingId: b3.id, amount: 996.45, type: "FULL", status: "VERIFIED", method: "Card (Demo)", notes: "Demo prepaid airport ride" },
      ],
    });

    // Expenses
    await prisma.expense.createMany({
      data: [
        { category: "Fuel", amount: 2850, expenseDate: daysFromNow(-10), vehicleId: vehicle1.id, bookingId: b1.id, description: "Jaipur-Pushkar round trip diesel/CNG (demo)", createdById: owner.id },
        { category: "Toll & Parking", amount: 640, expenseDate: daysFromNow(-9), vehicleId: vehicle1.id, bookingId: b1.id, description: "Highway toll receipts (demo)", createdById: staff.id },
        { category: "Maintenance", amount: 4200, expenseDate: daysFromNow(-4), vehicleId: vehicle2.id, description: "Periodic AC servicing & sanitization (demo)", createdById: owner.id },
        { category: "Driver Allowance", amount: 1200, expenseDate: daysFromNow(-3), vehicleId: vehicle2.id, description: "2-day outstation bhatta (demo)", createdById: owner.id },
      ],
    });

    // Demo Approved & Pending Reviews (explicitly labeled Demo!)
    await prisma.review.create({
      data: {
        bookingId: b1.id,
        userId: customer.id,
        rating: 5,
        comment: "[DEMO REVIEW] Very clean sedan, punctual pickup at Jaipur Airport, and transparent billing for our Pushkar trip.",
        isApproved: true,
      },
    });
    const b4 = await prisma.booking.findUnique({ where: { referenceId: "RPT-DEMO-1004" } });
    if (b4) {
      await prisma.review.create({
        data: {
          bookingId: b4.id,
          userId: customer2.id,
          packageId: pkgMap["royal-jaipur-ajmer-pushkar"],
          rating: 5,
          comment: "[DEMO PENDING] Great family coordination — awaiting admin moderation in the Reviews tab!",
          isApproved: false,
        },
      });
    }

    // CRM Follow-ups
    await prisma.customerFollowUp.createMany({
      data: [
        { customerId: customer.id, bookingId: b2.id, assignedToId: staff.id, contactName: customer.name, contactPhone: "9876543210", dueDate: daysFromNow(1), note: "Share driver mobile & vehicle number 12 hrs before Khatu Shyam Ji departure.", status: "PENDING" },
        { assignedToId: owner.id, contactName: "Amit Kulkarni (Demo)", contactPhone: "9811223344", dueDate: daysFromNow(0), note: "Send Jaipur–Mumbai morning flight quote options.", status: "PENDING" },
        { assignedToId: staff.id, contactName: "Neha Jain (Demo)", contactPhone: "9829887766", dueDate: daysFromNow(2), note: "Follow up on Udaipur heritage hotel shortlist.", status: "PENDING" },
      ],
    });

    // Saved Travellers & Wishlist for Demo Customer
    await prisma.savedTraveller.createMany({
      data: [
        { userId: customer.id, name: "Sunita Agarwal", age: 58, gender: "Female", relation: "Mother", phone: "9876543211", idProofType: "Aadhaar", idProofLast4: "4821" },
        { userId: customer.id, name: "Rohan Agarwal", age: 12, gender: "Male", relation: "Son", idProofType: "School ID", idProofLast4: "0912" },
      ],
    });

    await prisma.wishlistItem.createMany({
      data: [
        { userId: customer.id, packageId: pkgMap["udaipur-mount-abu-heritage"] },
        { userId: customer.id, packageId: pkgMap["golden-triangle-delhi-agra-jaipur"] },
      ],
    });

    // Referral Record
    await prisma.referral.create({
      data: {
        referrerId: customer.id,
        refereeId: customer2.id,
        bookingId: b3.id,
        status: "COMPLETED",
        rewardNote: "Demo referral credit applied",
      },
    });

    // Chat Lead & Newsletter
    await prisma.chatLead.create({
      data: {
        sessionId: "demo-chat-001",
        visitorName: "Ramesh Gupta (Demo)",
        visitorPhone: "9829110022",
        question: "Need 17-seater Tempo Traveller quote for Jaipur to Khatu Shyam Ji next weekend.",
        status: "NEW",
      },
    });

    await prisma.newsletterSubscriber.createMany({
      data: [
        { email: "demo.customer@razzpurohittours.com" },
        { email: "priya.verma@razzpurohittours.com" },
      ],
    });

    // Activity Log
    await prisma.activityLog.createMany({
      data: [
        { userId: owner.id, role: "OWNER", action: "DEMO_SEED_COMPLETED", entityType: "System", detailsJson: JSON.stringify({ note: "Seeded full demo dataset" }) },
        { userId: staff.id, role: "STAFF", action: "BOOKING_CONFIRMED", entityType: "Booking", entityId: b2.id, detailsJson: JSON.stringify({ referenceId: b2.referenceId }) },
        { userId: owner.id, role: "OWNER", action: "DRIVER_ASSIGNED", entityType: "Booking", entityId: b3.id, detailsJson: JSON.stringify({ driver: driverUser2.name }) },
      ],
    });
  }

  // 10. FAQs
  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({
      data: [
        { category: "booking", questionEn: "How do I book a cab or tour package with Razzpurohit Tours & Travels?", questionHi: "मैं रज़पुरोहित टूर्स एंड ट्रैवल्स के साथ कैब या टूर पैकेज कैसे बुक करूं?", answerEn: "Submit your travel details through any booking form on our website to receive an instant booking reference ID. You can then confirm directly on WhatsApp or call 9079053287.", answerHi: "वेबसाइट पर किसी भी बुकिंग फॉर्म में अपनी यात्रा का विवरण भरें और तुरंत रेफरेंस आईडी प्राप्त करें।", sortOrder: 1 },
        { category: "pricing", questionEn: "Are toll tax and parking included in cab fare estimates?", questionHi: "क्या टोल टैक्स और पार्किंग कैब किराये में शामिल होते हैं?", answerEn: "No. Toll tax, parking charges, and interstate entry permits are shown separately and billed strictly at actuals.", answerHi: "नहीं। टोल टैक्स, पार्किंग और राज्य प्रवेश परमिट अलग से वास्तविक रसीद के अनुसार लिए जाते हैं।", sortOrder: 2 },
        { category: "services", questionEn: "Do you provide Flight, Train, Bus, and Hotel bookings too?", questionHi: "क्या आप फ्लाइट, ट्रेन, बस और होटल बुकिंग भी करते हैं?", answerEn: "Yes. Submit an enquiry through our dedicated tabs and our 24×7 travel desk sends verified options and transparent quotes.", answerHi: "जी हाँ। हमारी वेबसाइट से फ्लाइट, ट्रेन, बस या होटल की इंक्वायरी भेजें।", sortOrder: 3 },
        { category: "support", questionEn: "Do you offer 24×7 Jaipur Airport pickup and drop?", questionHi: "क्या आप 24×7 जयपुर एयरपोर्ट पिकअप और ड्रॉप सुविधा देते हैं?", answerEn: "Yes, we operate round-the-clock pickups and drops at Jaipur International Airport (JAI) with timely chauffeur dispatch.", answerHi: "जी हाँ, जयपुर इंटरनेशनल एयरपोर्ट (JAI) के लिए 24 घंटे पिकअप और ड्रॉप सेवा उपलब्ध है।", sortOrder: 4 },
        { category: "cancellation", questionEn: "How can I track or request cancellation of my booking?", questionHi: "मैं अपनी बुकिंग ट्रैक कैसे करूं या कैंसिलेशन का अनुरोध कैसे भेजूं?", answerEn: "Visit the Track Booking page and enter your reference ID (e.g. RPT-DEMO-1002) and registered mobile number (9876543210).", answerHi: "'बुकिंग ट्रैक करें' पेज पर अपना रेफरेंस आईडी और मोबाइल नंबर दर्ज करें।", sortOrder: 5 },
      ],
    });
  }

  // 11. Gallery
  if ((await prisma.galleryItem.count()) === 0) {
    await prisma.galleryItem.createMany({
      data: [
        { titleEn: "Hawa Mahal & Heritage Arrival", titleHi: "हवा महल और शाही आगमन", category: "jaipur", imageUrl: "/images/hero-jaipur.jpg", caption: "Golden hour drives through Jaipur's historic Pink City", sortOrder: 1 },
        { titleEn: "Amber Fort Morning", titleHi: "आमेर किला सूर्योदय", category: "jaipur", imageUrl: "/images/hero-amber.jpg", caption: "Sunrise views over Maota Lake and Aravalli hills", sortOrder: 2 },
        { titleEn: "Sacred Temple Pilgrimage", titleHi: "पावन धार्मिक यात्रा", category: "dharmik", imageUrl: "/images/dest-dharmik.jpg", caption: "Peaceful evening aarti on Dharmik Yatra routes", sortOrder: 3 },
        { titleEn: "Lake Pichola, Udaipur", titleHi: "पिछोला झील, उदयपुर", category: "rajasthan", imageUrl: "/images/dest-udaipur.jpg", caption: "Evening calm in the City of Lakes", sortOrder: 4 },
        { titleEn: "Golden Fort, Jaisalmer", titleHi: "स्वर्ण किला, जैसलमेर", category: "rajasthan", imageUrl: "/images/dest-jaisalmer.jpg", caption: "Scenic desert highway leading to Jaisalmer", sortOrder: 5 },
        { titleEn: "Taj Mahal Sunrise", titleHi: "ताज महल सूर्योदय", category: "all-india", imageUrl: "/images/dest-india-tour.jpg", caption: "Golden Triangle classic morning stop", sortOrder: 6 },
        { titleEn: "Executive Sedan Fleet", titleHi: "सेडान कैब", category: "fleet", imageUrl: "/images/vehicle-sedan.jpg", caption: "Clean AC comfort for airport & city rides", sortOrder: 7 },
        { titleEn: "Premium Family SUV", titleHi: "प्रीमियम एसयूवी", category: "fleet", imageUrl: "/images/vehicle-suv.jpg", caption: "Spacious seating for long Rajasthan highways", sortOrder: 8 },
        { titleEn: "Group Tempo Traveller", titleHi: "टेम्पो ट्रैवलर", category: "fleet", imageUrl: "/images/vehicle-tempo.jpg", caption: "Ideal for family pilgrimages and group tours", sortOrder: 9 },
        { titleEn: "Luxury AC Coach Bus", titleHi: "लक्ज़री एसी कोच बस", category: "fleet", imageUrl: "/images/vehicle-luxury-bus.jpg", caption: "45–52 seater luxury bus for weddings & group tours", sortOrder: 10 },
      ],
    });
  }

  // 12. Blog Posts
  const blogs = [
    {
      slug: "jaipur-airport-to-city-travel-guide",
      titleEn: "Complete Guide to Jaipur Airport Pickup & Local Sightseeing",
      titleHi: "जयपुर एयरपोर्ट पिकअप और लोकल साइटसीइंग की संपूर्ण मार्गदर्शिका",
      excerptEn: "How to organize smooth Jaipur International Airport transfers and cover major heritage landmarks comfortably.",
      excerptHi: "जयपुर एयरपोर्ट ट्रांसफर और प्रमुख ऐतिहासिक स्थलों को आराम से घूमने के टिप्स।",
      contentEn: "Jaipur International Airport (JAI) connects Rajasthan's capital to major Indian cities.\n\n**Recommended Day-One Route**\nStart at Amber Fort, pause at Jal Mahal, then explore Hawa Mahal, City Palace, and Jantar Mantar.\n\nCall or WhatsApp Razzpurohit Tours & Travels on 9079053287.",
      contentHi: "जयपुर एयरपोर्ट से सीधे आमेर किला, जल महल, हवा महल और सिटी पैलेस दर्शन के लिए 9079053287 पर संपर्क करें।",
      coverImage: "/images/hero-jaipur.jpg",
      tags: "Jaipur, Airport Transfer, Travel Guide",
      isPublished: true,
      publishedAt: daysFromNow(-20),
    },
    {
      slug: "planning-khatu-shyam-salasar-balaji-yatra",
      titleEn: "Planning a Comfortable Khatu Shyam Ji & Salasar Balaji Yatra from Jaipur",
      titleHi: "जयपुर से खाटू श्याम जी एवं सालासर बालाजी यात्रा की तैयारी",
      excerptEn: "Essential tips for families and senior citizens travelling from Jaipur to Khatu Shyam Ji and Salasar Balaji.",
      excerptHi: "खाटू श्याम जी और सालासर बालाजी जाने वाले परिवारों व वरिष्ठ नागरिकों के लिए उपयोगी सुझाव।",
      contentEn: "Early morning departure avoids traffic and ensures calm darshan.\n\nChoose Sedan for couples, SUV for 5–7 family members, or Tempo Traveller for groups of 10–17.\n\nCall/WhatsApp 9079053287.",
      contentHi: "सुबह जल्दी प्रस्थान करने से शांत दर्शन का लाभ मिलता है। 9079053287 पर संपर्क करें।",
      coverImage: "/images/dest-dharmik.jpg",
      tags: "Dharmik Yatra, Khatu Shyam Ji, Salasar Balaji",
      isPublished: true,
      publishedAt: daysFromNow(-12),
    },
    {
      slug: "rajasthan-family-road-trip-checklist",
      titleEn: "Essential Checklist for a Smooth Rajasthan Outstation Road Trip",
      titleHi: "राजस्थान रोड ट्रिप के लिए आवश्यक चेकलिस्ट",
      excerptEn: "What to pack, how to pace drives across Jaipur, Jodhpur, Udaipur & Jaisalmer, and what to check before confirming.",
      excerptHi: "जयपुर, जोधपुर, उदयपुर और जैसलमेर रोड ट्रिप से पहले महत्वपूर्ण बातें।",
      contentEn: "Confirm seating/luggage capacity, separate toll & parking policy, driver allowance, and save your booking reference ID before departure.\n\n24×7 support: 9079053287.",
      contentHi: "बुकिंग से पहले यात्रियों के अनुसार वाहन चुनें व रेफरेंस आईडी सुरक्षित रखें।",
      coverImage: "/images/dest-jaisalmer.jpg",
      tags: "Rajasthan, Road Trip, Tips",
      isPublished: true,
      publishedAt: daysFromNow(-5),
    },
  ];

  for (const post of blogs) {
    await prisma.blogPost.upsert({ where: { slug: post.slug }, update: {}, create: post });
  }

  console.log("✅ DEMO seed completed!");
  console.log("--------------------------------------------");
  console.log("Admin (Owner):   owner@razzpurohittours.com / DemoOwner@2026");
  console.log("Admin (Staff):   staff@razzpurohittours.com / DemoStaff@2026");
  console.log("Customer:        demo.customer@razzpurohittours.com / DemoUser@2026  (phone: 9876543210)");
  console.log("Driver:          demo.driver@razzpurohittours.com / DemoDriver@2026  (phone: 9829001122)");
  console.log("Track Demo Ref:  RPT-DEMO-1002  +  9876543210");
  console.log("Demo Coupons:    WELCOME10, JAIPUR500");
  console.log("--------------------------------------------");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
