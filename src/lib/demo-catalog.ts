export interface HotelRoomType {
  id: string;
  name: string;
  bedType: string;
  maxAdults: number;
  sizeSqFt: number;
  pricePerNight: number;
  breakfastExtra: number;
  refundable: boolean;
}

export interface DemoHotel {
  id: string;
  name: string;
  city: string;
  area: string;
  stars: number;
  rating: number;
  reviewCount: number;
  category: "Heritage" | "Luxury" | "Boutique" | "Business" | "Family" | "Pilgrimage";
  imageUrl: string;
  highlights: string[];
  amenities: string[];
  checkIn: string;
  checkOut: string;
  distanceNote: string;
  badge?: string;
  rooms: HotelRoomType[];
}

export interface DemoBusService {
  id: string;
  operator: string;
  busName: string;
  busType: "Volvo Multi-Axle" | "AC Sleeper" | "AC Seater/Sleeper" | "AC Seater" | "Mini Coach" | "BharatBenz AC";
  from: string;
  to: string;
  departure: string;
  arrival: string;
  duration: string;
  price: number;
  rating: number;
  reviewCount: number;
  seatsTotal: number;
  seatsLeft: number;
  boardingPoints: string[];
  droppingPoints: string[];
  amenities: string[];
  liveTracking: boolean;
  womenFriendly: boolean;
  cancellationNote: string;
  badge?: string;
}

export const DEMO_HOTELS: DemoHotel[] = [
  {
    id: "htl-jaipur-heritage",
    name: "Rajputana Haveli Heritage Resort",
    city: "Jaipur",
    area: "Bani Park",
    stars: 5,
    rating: 4.8,
    reviewCount: 412,
    category: "Heritage",
    imageUrl: "/images/hero-jaipur.jpg",
    highlights: ["Courtyard Pool", "Rooftop Fort View", "Airport Pickup Available"],
    amenities: ["Free Wi-Fi", "Swimming Pool", "AC", "Parking", "Restaurant", "Room Service", "Airport Shuttle"],
    checkIn: "14:00",
    checkOut: "11:00",
    distanceNote: "3.2 km from Jaipur Railway Station",
    badge: "Most Popular",
    rooms: [
      { id: "r1", name: "Heritage Deluxe Room", bedType: "1 King Bed", maxAdults: 2, sizeSqFt: 320, pricePerNight: 4200, breakfastExtra: 450, refundable: true },
      { id: "r2", name: "Royal Jharokha Super Deluxe", bedType: "1 King + Daybed", maxAdults: 3, sizeSqFt: 420, pricePerNight: 5600, breakfastExtra: 550, refundable: true },
      { id: "r3", name: "Maharaja Family Suite", bedType: "2 Queen Beds", maxAdults: 4, sizeSqFt: 610, pricePerNight: 8400, breakfastExtra: 750, refundable: true },
    ],
  },
  {
    id: "htl-jaipur-palace",
    name: "Amber Courtyard Grand Palace",
    city: "Jaipur",
    area: "Amer Road",
    stars: 4,
    rating: 4.6,
    reviewCount: 289,
    category: "Boutique",
    imageUrl: "/images/hero-amber.jpg",
    highlights: ["Hill View Balconies", "Traditional Welcome", "Lawn Events"],
    amenities: ["Free Wi-Fi", "AC", "Parking", "Restaurant", "Garden", "Family Rooms", "24×7 Front Desk"],
    checkIn: "13:00",
    checkOut: "11:00",
    distanceNote: "2.1 km from Jal Mahal",
    badge: "Great View",
    rooms: [
      { id: "r1", name: "Courtyard Classic Room", bedType: "1 Queen Bed", maxAdults: 2, sizeSqFt: 280, pricePerNight: 3100, breakfastExtra: 350, refundable: true },
      { id: "r2", name: "Aravalli View Balcony Room", bedType: "1 King Bed", maxAdults: 3, sizeSqFt: 360, pricePerNight: 4300, breakfastExtra: 450, refundable: true },
      { id: "r3", name: "Heritage Connecting Family Suite", bedType: "2 King Beds", maxAdults: 4, sizeSqFt: 540, pricePerNight: 6500, breakfastExtra: 650, refundable: false },
    ],
  },
  {
    id: "htl-jaipur-business",
    name: "Pink City Executive Suites",
    city: "Jaipur",
    area: "MI Road",
    stars: 4,
    rating: 4.5,
    reviewCount: 530,
    category: "Business",
    imageUrl: "/images/vehicle-sedan.jpg",
    highlights: ["City Centre Location", "Early Check-in on Request", "Work Desk"],
    amenities: ["Free Wi-Fi", "AC", "Parking", "Elevator", "Breakfast Buffet", "Laundry", "Conference Room"],
    checkIn: "12:00",
    checkOut: "11:00",
    distanceNote: "1.0 km from Sindhi Camp Metro",
    rooms: [
      { id: "r1", name: "Executive Smart Room", bedType: "1 Queen Bed", maxAdults: 2, sizeSqFt: 245, pricePerNight: 2499, breakfastExtra: 300, refundable: true },
      { id: "r2", name: "Club Premier Room", bedType: "1 King Bed", maxAdults: 3, sizeSqFt: 330, pricePerNight: 3499, breakfastExtra: 400, refundable: true },
    ],
  },
  {
    id: "htl-jaipur-budget",
    name: "Sawai Comfort Residency",
    city: "Jaipur",
    area: "Malviya Nagar (Near Airport)",
    stars: 3,
    rating: 4.3,
    reviewCount: 194,
    category: "Family",
    imageUrl: "/images/hero-desert.jpg",
    highlights: ["10 min to JAI Airport", "Clean Family Rooms", "Pure Veg Kitchen"],
    amenities: ["Free Wi-Fi", "AC", "Parking", "Pure Veg Food", "24×7 Front Desk", "Airport Shuttle"],
    checkIn: "12:00",
    checkOut: "11:00",
    distanceNote: "2.8 km from Jaipur International Airport",
    badge: "Near Airport",
    rooms: [
      { id: "r1", name: "Standard AC Room", bedType: "1 Queen Bed", maxAdults: 2, sizeSqFt: 210, pricePerNight: 1599, breakfastExtra: 220, refundable: true },
      { id: "r2", name: "Family Triple AC Room", bedType: "1 King + 1 Single", maxAdults: 3, sizeSqFt: 290, pricePerNight: 2199, breakfastExtra: 300, refundable: true },
      { id: "r3", name: "Quad Family Room", bedType: "2 Queen Beds", maxAdults: 4, sizeSqFt: 350, pricePerNight: 2799, breakfastExtra: 380, refundable: true },
    ],
  },
  {
    id: "htl-udaipur-lake",
    name: "Pichola Royal Lakeview Resort",
    city: "Udaipur",
    area: "Lake Pichola",
    stars: 5,
    rating: 4.9,
    reviewCount: 621,
    category: "Luxury",
    imageUrl: "/images/dest-udaipur.jpg",
    highlights: ["Lakefront Terrace", "Sunset Dining", "Boat Jetty Access"],
    amenities: ["Free Wi-Fi", "Swimming Pool", "Spa", "AC", "Lake View", "Restaurant", "Valet Parking"],
    checkIn: "14:00",
    checkOut: "11:00",
    distanceNote: "0.4 km from City Palace Gate",
    badge: "Top Rated",
    rooms: [
      { id: "r1", name: "Lake Facing Deluxe", bedType: "1 King Bed", maxAdults: 2, sizeSqFt: 360, pricePerNight: 6800, breakfastExtra: 650, refundable: true },
      { id: "r2", name: "Royal Pichola Suite", bedType: "1 King + Lounge", maxAdults: 3, sizeSqFt: 580, pricePerNight: 10900, breakfastExtra: 850, refundable: true },
      { id: "r3", name: "Heritage Family Villa", bedType: "2 King Beds", maxAdults: 4, sizeSqFt: 760, pricePerNight: 14500, breakfastExtra: 1100, refundable: false },
    ],
  },
  {
    id: "htl-udaipur-comfort",
    name: "Mewar Palms Boutique Hotel",
    city: "Udaipur",
    area: "Fateh Sagar",
    stars: 4,
    rating: 4.5,
    reviewCount: 238,
    category: "Family",
    imageUrl: "/images/dest-udaipur.jpg",
    highlights: ["Rooftop Pool", "Kids Friendly", "Pure Veg Options"],
    amenities: ["Free Wi-Fi", "Swimming Pool", "AC", "Parking", "Restaurant", "Pure Veg Food"],
    checkIn: "13:00",
    checkOut: "11:00",
    distanceNote: "1.5 km from Fateh Sagar Lake",
    rooms: [
      { id: "r1", name: "Superior Garden Room", bedType: "1 Queen Bed", maxAdults: 2, sizeSqFt: 280, pricePerNight: 3400, breakfastExtra: 350, refundable: true },
      { id: "r2", name: "Family Lakeview Suite", bedType: "2 Queen Beds", maxAdults: 4, sizeSqFt: 480, pricePerNight: 5600, breakfastExtra: 550, refundable: true },
    ],
  },
  {
    id: "htl-jaisalmer-fort",
    name: "Golden Dunes Heritage Camp & Haveli",
    city: "Jaisalmer",
    area: "Sam Sand Dunes",
    stars: 4,
    rating: 4.7,
    reviewCount: 345,
    category: "Heritage",
    imageUrl: "/images/dest-jaisalmer.jpg",
    highlights: ["Swiss AC Tents", "Evening Folk Dance", "Desert Sunset Views"],
    amenities: ["AC", "Free Wi-Fi", "Parking", "Cultural Program", "Restaurant", "Desert Safari Desk"],
    checkIn: "15:00",
    checkOut: "10:00",
    distanceNote: "Near Sam Sunset Point",
    badge: "Desert Special",
    rooms: [
      { id: "r1", name: "Luxury Swiss AC Tent", bedType: "1 King Bed", maxAdults: 2, sizeSqFt: 340, pricePerNight: 4500, breakfastExtra: 400, refundable: true },
      { id: "r2", name: "Royal Maharaja Desert Suite", bedType: "1 King + Twin", maxAdults: 4, sizeSqFt: 490, pricePerNight: 6900, breakfastExtra: 600, refundable: true },
    ],
  },
  {
    id: "htl-jodhpur-blue",
    name: "Mehrangarh Vista Heritage Inn",
    city: "Jodhpur",
    area: "Clock Tower Road",
    stars: 4,
    rating: 4.6,
    reviewCount: 277,
    category: "Heritage",
    imageUrl: "/images/hero-desert.jpg",
    highlights: ["Fort Facing Rooftop", "Walking to Old Market", "Guided Tours"],
    amenities: ["Free Wi-Fi", "AC", "Rooftop Dining", "Parking", "Room Service", "Tour Desk"],
    checkIn: "13:00",
    checkOut: "11:00",
    distanceNote: "1.1 km from Mehrangarh Fort",
    rooms: [
      { id: "r1", name: "Blue City Deluxe", bedType: "1 Queen Bed", maxAdults: 2, sizeSqFt: 260, pricePerNight: 2900, breakfastExtra: 320, refundable: true },
      { id: "r2", name: "Fort View Heritage Room", bedType: "1 King Bed", maxAdults: 3, sizeSqFt: 370, pricePerNight: 4200, breakfastExtra: 450, refundable: true },
    ],
  },
  {
    id: "htl-khatu-dham",
    name: "Shyam Darbar Yatra Niwas",
    city: "Khatu Shyam Ji",
    area: "Ringas–Khatu Road",
    stars: 3,
    rating: 4.5,
    reviewCount: 318,
    category: "Pilgrimage",
    imageUrl: "/images/dest-dharmik.jpg",
    highlights: ["Pure Sattvik Kitchen", "Senior Citizen Lift", "Early Darshan Drop"],
    amenities: ["Free Wi-Fi", "AC", "Elevator", "Parking", "Pure Veg Food", "Temple Shuttle"],
    checkIn: "12:00",
    checkOut: "10:00",
    distanceNote: "0.9 km from Shri Khatu Shyam Ji Temple",
    badge: "Yatra Favourite",
    rooms: [
      { id: "r1", name: "Shyam Deluxe AC Room", bedType: "1 King Bed", maxAdults: 2, sizeSqFt: 220, pricePerNight: 1850, breakfastExtra: 200, refundable: true },
      { id: "r2", name: "Family Darshan Suite", bedType: "2 Queen Beds", maxAdults: 4, sizeSqFt: 360, pricePerNight: 2950, breakfastExtra: 350, refundable: true },
    ],
  },
  {
    id: "htl-pushkar-sarovar",
    name: "Pushkar Sarovar Retreat",
    city: "Pushkar",
    area: "Pushkar Lake",
    stars: 4,
    rating: 4.6,
    reviewCount: 162,
    category: "Boutique",
    imageUrl: "/images/dest-dharmik.jpg",
    highlights: ["Peaceful Garden Pool", "Pure Veg Dining", "Close to Brahma Temple"],
    amenities: ["Free Wi-Fi", "Swimming Pool", "AC", "Parking", "Pure Veg Food", "Yoga Lawn"],
    checkIn: "14:00",
    checkOut: "11:00",
    distanceNote: "1.2 km from Pushkar Lake",
    rooms: [
      { id: "r1", name: "Lotus Garden Room", bedType: "1 King Bed", maxAdults: 2, sizeSqFt: 290, pricePerNight: 2800, breakfastExtra: 300, refundable: true },
      { id: "r2", name: "Family Cottage Suite", bedType: "2 Queen Beds", maxAdults: 4, sizeSqFt: 470, pricePerNight: 4600, breakfastExtra: 500, refundable: true },
    ],
  },
  {
    id: "htl-agra-taj",
    name: "Taj Horizon Grand Hotel",
    city: "Agra",
    area: "Fatehabad Road",
    stars: 5,
    rating: 4.7,
    reviewCount: 488,
    category: "Luxury",
    imageUrl: "/images/dest-india-tour.jpg",
    highlights: ["Taj East Gate 10 min", "Rooftop Pool", "Sunrise Guide Desk"],
    amenities: ["Free Wi-Fi", "Swimming Pool", "AC", "Parking", "Spa", "Restaurant", "Elevator"],
    checkIn: "14:00",
    checkOut: "12:00",
    distanceNote: "2.4 km from Taj Mahal",
    badge: "Golden Triangle Pick",
    rooms: [
      { id: "r1", name: "Premier Taj Corridor Room", bedType: "1 King Bed", maxAdults: 2, sizeSqFt: 350, pricePerNight: 4900, breakfastExtra: 550, refundable: true },
      { id: "r2", name: "Club Family Suite", bedType: "2 Queen Beds", maxAdults: 4, sizeSqFt: 590, pricePerNight: 8200, breakfastExtra: 800, refundable: true },
    ],
  },
  {
    id: "htl-delhi-aerocity",
    name: "Imperial Connaught Residency",
    city: "Delhi",
    area: "Aerocity / Central",
    stars: 4,
    rating: 4.5,
    reviewCount: 512,
    category: "Business",
    imageUrl: "/images/dest-india-tour.jpg",
    highlights: ["Fast Airport Access", "24×7 Room Service", "Metro Connectivity"],
    amenities: ["Free Wi-Fi", "AC", "Parking", "Gym", "Elevator", "Restaurant", "Airport Shuttle"],
    checkIn: "14:00",
    checkOut: "11:00",
    distanceNote: "4.0 km from IGI Airport T3",
    rooms: [
      { id: "r1", name: "Business King Room", bedType: "1 King Bed", maxAdults: 2, sizeSqFt: 290, pricePerNight: 4400, breakfastExtra: 450, refundable: true },
      { id: "r2", name: "Executive Suite", bedType: "1 King + Sofa Bed", maxAdults: 3, sizeSqFt: 450, pricePerNight: 6200, breakfastExtra: 600, refundable: true },
    ],
  },
];

// 28 Realistic Named Tourist & Intercity Bus Services (Demo Data with Amenities & Schedules)
const RAW_BUS_DEFS: Array<{
  op: string;
  name: string;
  type: DemoBusService["busType"];
  from: string;
  to: string;
  dep: string;
  arr: string;
  dur: string;
  price: number;
  rating: number;
  left: number;
  badge?: string;
  women?: boolean;
}> = [
  { op: "Razzpurohit Royal Coach", name: "Volvo 9600 Multi-Axle AC Sleeper", type: "Volvo Multi-Axle", from: "Jaipur", to: "Delhi", dep: "06:00", arr: "11:15", dur: "5h 15m", price: 899, rating: 4.9, left: 11, badge: "Flagship", women: true },
  { op: "Razzpurohit Royal Coach", name: "BharatBenz AC Seater/Sleeper", type: "BharatBenz AC", from: "Jaipur", to: "Delhi", dep: "22:30", arr: "04:10", dur: "5h 40m", price: 749, rating: 4.8, left: 14, women: true },
  { op: "RSRTC Volvo Goldline", name: "Scania AC Multi-Axle Seater", type: "Volvo Multi-Axle", from: "Jaipur", to: "Delhi", dep: "07:30", arr: "12:45", dur: "5h 15m", price: 960, rating: 4.6, left: 9 },
  { op: "Maharaja Travels", name: "AC Sleeper (2+1) Express", type: "AC Sleeper", from: "Jaipur", to: "Delhi", dep: "23:15", arr: "04:50", dur: "5h 35m", price: 699, rating: 4.4, left: 18 },
  { op: "Pink City Express", name: "Executive AC Seater Pushback", type: "AC Seater", from: "Jaipur", to: "Delhi", dep: "15:00", arr: "20:30", dur: "5h 30m", price: 549, rating: 4.3, left: 22 },
  { op: "Shreenath Solitaire", name: "Volvo B11R Multi-Axle Sleeper", type: "Volvo Multi-Axle", from: "Jaipur", to: "Udaipur", dep: "21:30", arr: "05:15", dur: "7h 45m", price: 1150, rating: 4.8, left: 7, badge: "Top Rated", women: true },
  { op: "Mewar Royale Travels", name: "BharatBenz AC Sleeper (2+1)", type: "BharatBenz AC", from: "Jaipur", to: "Udaipur", dep: "22:15", arr: "06:00", dur: "7h 45m", price: 980, rating: 4.6, left: 12, women: true },
  { op: "Kalpana Travels", name: "AC Seater/Sleeper Comfort", type: "AC Seater/Sleeper", from: "Jaipur", to: "Udaipur", dep: "13:00", arr: "20:45", dur: "7h 45m", price: 799, rating: 4.4, left: 16 },
  { op: "Razzpurohit Express", name: "Lakeside AC Sleeper", type: "AC Sleeper", from: "Jaipur", to: "Udaipur", dep: "23:00", arr: "06:45", dur: "7h 45m", price: 899, rating: 4.7, left: 10 },
  { op: "Jain Travels Regd", name: "Marwar AC Sleeper (2+1)", type: "AC Sleeper", from: "Jaipur", to: "Jodhpur", dep: "22:00", arr: "04:45", dur: "6h 45m", price: 780, rating: 4.5, left: 13 },
  { op: "Vikas Travels", name: "Volvo AC Multi-Axle Seater", type: "Volvo Multi-Axle", from: "Jaipur", to: "Jodhpur", dep: "06:45", arr: "13:15", dur: "6h 30m", price: 890, rating: 4.6, left: 15, women: true },
  { op: "Rathore Desert Lines", name: "BharatBenz AC Seater/Sleeper", type: "BharatBenz AC", from: "Jaipur", to: "Jodhpur", dep: "14:30", arr: "21:15", dur: "6h 45m", price: 699, rating: 4.4, left: 19 },
  { op: "Jaisalmer Gold Star", name: "Royal Desert AC Sleeper (2+1)", type: "AC Sleeper", from: "Jaipur", to: "Jaisalmer", dep: "19:00", arr: "06:30", dur: "11h 30m", price: 1299, rating: 4.7, left: 8, badge: "Overnight" },
  { op: "Thar Heritage Coach", name: "Volvo AC Sleeper Express", type: "Volvo Multi-Axle", from: "Jaipur", to: "Jaisalmer", dep: "20:00", arr: "07:15", dur: "11h 15m", price: 1499, rating: 4.8, left: 6, women: true },
  { op: "Bikaner Marudhar", name: "AC Sleeper (2+1)", type: "AC Sleeper", from: "Jaipur", to: "Bikaner", dep: "22:30", arr: "05:30", dur: "7h 00m", price: 720, rating: 4.4, left: 17 },
  { op: "Razzpurohit Yatra Coach", name: "AC Pushback Mini Coach (31S)", type: "Mini Coach", from: "Jaipur", to: "Khatu Shyam Ji", dep: "06:00", arr: "08:00", dur: "2h 00m", price: 299, rating: 4.9, left: 12, badge: "Dharmik Special", women: true },
  { op: "Shyam Bhakt Express", name: "AC Deluxe Seater (2+2)", type: "AC Seater", from: "Jaipur", to: "Khatu Shyam Ji", dep: "07:30", arr: "09:30", dur: "2h 00m", price: 249, rating: 4.6, left: 19 },
  { op: "Salasar Balaji Coach", name: "AC Mini Coach (27S)", type: "Mini Coach", from: "Jaipur", to: "Salasar Balaji", dep: "05:45", arr: "09:30", dur: "3h 45m", price: 399, rating: 4.7, left: 11, badge: "Pilgrimage" },
  { op: "Ganga Sagar Travels", name: "Volvo AC Sleeper (Haridwar)", type: "Volvo Multi-Axle", from: "Jaipur", to: "Haridwar", dep: "19:30", arr: "06:15", dur: "10h 45m", price: 1250, rating: 4.7, left: 9, women: true },
  { op: "Devbhoomi Express", name: "AC Seater/Sleeper Comfort", type: "AC Seater/Sleeper", from: "Jaipur", to: "Haridwar", dep: "20:45", arr: "07:30", dur: "10h 45m", price: 999, rating: 4.5, left: 14 },
  { op: "Braj Bhoomi Travels", name: "AC Deluxe Seater Pushback", type: "AC Seater", from: "Jaipur", to: "Agra", dep: "07:00", arr: "11:45", dur: "4h 45m", price: 499, rating: 4.5, left: 21 },
  { op: "Taj Express Lines", name: "BharatBenz AC Seater/Sleeper", type: "BharatBenz AC", from: "Jaipur", to: "Agra", dep: "16:30", arr: "21:15", dur: "4h 45m", price: 599, rating: 4.6, left: 13 },
  { op: "Gujarat Royal Line", name: "Volvo Multi-Axle AC Sleeper", type: "Volvo Multi-Axle", from: "Jaipur", to: "Ahmedabad", dep: "19:00", arr: "07:00", dur: "12h 00m", price: 1399, rating: 4.8, left: 8, badge: "Fastest", women: true },
  { op: "Mahasagar Travels", name: "AC Sleeper (2+1) Executive", type: "AC Sleeper", from: "Jaipur", to: "Ahmedabad", dep: "20:30", arr: "08:45", dur: "12h 15m", price: 1180, rating: 4.5, left: 15 },
  { op: "Malwa Comfort Coach", name: "BharatBenz AC Sleeper", type: "BharatBenz AC", from: "Jaipur", to: "Indore", dep: "20:00", arr: "06:30", dur: "10h 30m", price: 1099, rating: 4.6, left: 12 },
  { op: "Ajmer Pushkar Shuttle", name: "AC Pushback Mini Coach", type: "Mini Coach", from: "Jaipur", to: "Ajmer", dep: "08:00", arr: "10:45", dur: "2h 45m", price: 329, rating: 4.7, left: 18 },
  { op: "Kota Education Express", name: "AC Seater/Sleeper (2+1)", type: "AC Seater/Sleeper", from: "Jaipur", to: "Kota", dep: "23:00", arr: "04:30", dur: "5h 30m", price: 620, rating: 4.4, left: 16 },
  { op: "Aravalli Hills Express", name: "Luxury AC Sleeper (2+1)", type: "AC Sleeper", from: "Jaipur", to: "Mount Abu", dep: "20:15", arr: "05:30", dur: "9h 15m", price: 1080, rating: 4.6, left: 10, badge: "Hill Route" },
];

export const DEMO_BUSES: DemoBusService[] = RAW_BUS_DEFS.map((b, idx) => ({
  id: `bus-${idx + 1}`,
  operator: b.op,
  busName: b.name,
  busType: b.type,
  from: b.from,
  to: b.to,
  departure: b.dep,
  arrival: b.arr,
  duration: b.dur,
  price: b.price,
  rating: b.rating,
  reviewCount: 68 + ((idx * 37) % 340),
  seatsTotal: b.type === "Mini Coach" ? 31 : 36,
  seatsLeft: b.left,
  boardingPoints: [`${b.from} Sindhi Camp / Bus Stand`, `${b.from} Metro / Bypass`, `${b.from} Heritage Point`],
  droppingPoints: [`${b.to} Central Bus Stand`, `${b.to} Railway Station`, `${b.to} City Bypass`],
  amenities:
    b.type === "Volvo Multi-Axle"
      ? ["AC", "Free Wi-Fi", "Charging Port", "Blanket & Pillow", "Water Bottle", "Live GPS", "CCTV", "Reading Light"]
      : b.type === "BharatBenz AC"
      ? ["AC", "Charging Port", "Blanket", "Water Bottle", "Live GPS", "CCTV", "Pushback Comfort"]
      : b.type === "Mini Coach"
      ? ["AC", "Pushback Seats", "Music System", "First-Aid Kit", "Water Bottle"]
      : ["AC", "Charging Port", "Reading Light", "Water Bottle", "Live GPS", "Emergency Exit"],
  liveTracking: b.type !== "Mini Coach",
  womenFriendly: Boolean(b.women),
  cancellationNote: "Free cancellation up to 12 hrs before departure (demo policy)",
  badge: b.badge,
}));

export const BUS_DESTINATIONS = Array.from(new Set(DEMO_BUSES.map((b) => b.to))).sort();
export const HOTEL_CITIES = Array.from(new Set(DEMO_HOTELS.map((h) => h.city))).sort();

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 1;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  return Math.max(1, Math.min(30, Number.isNaN(diff) ? 1 : diff));
}
