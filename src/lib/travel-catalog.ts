export interface DemoFlightService {
  id: string;
  airline: string;
  airlineCode: string;
  flightNo: string;
  aircraft: string;
  from: string;
  fromCode: string;
  to: string;
  toCode: string;
  departure: string;
  arrival: string;
  duration: string;
  stops: 0 | 1;
  stopCity?: string;
  economyPrice: number;
  baggageCabin: string;
  baggageCheckin: string;
  refundable: boolean;
  mealIncluded: boolean;
  seatsLeft: number;
  badge?: string;
}

export interface TrainClassAvailability {
  code: "SL" | "3A" | "2A" | "1A" | "CC" | "EC";
  label: string;
  fare: number;
  status: "AVAILABLE" | "RAC" | "WL";
  count: number;
}

export interface DemoTrainService {
  id: string;
  trainNo: string;
  name: string;
  type: "Vande Bharat" | "Shatabdi" | "Rajdhani" | "Superfast" | "Express" | "Intercity";
  from: string;
  fromCode: string;
  to: string;
  toCode: string;
  departure: string;
  arrival: string;
  duration: string;
  days: string; // e.g. "Daily" or "Mon, Wed, Fri"
  pantry: boolean;
  rating: number;
  classes: TrainClassAvailability[];
  badge?: string;
}

export const DEMO_FLIGHTS: DemoFlightService[] = [
  { id: "flt-1", airline: "IndiGo", airlineCode: "6E", flightNo: "6E-2014", aircraft: "Airbus A320neo", from: "Jaipur", fromCode: "JAI", to: "Mumbai", toCode: "BOM", departure: "06:15", arrival: "08:05", duration: "1h 50m", stops: 0, economyPrice: 4499, baggageCabin: "7 kg", baggageCheckin: "15 kg", refundable: true, mealIncluded: false, seatsLeft: 9, badge: "Cheapest" },
  { id: "flt-2", airline: "Air India", airlineCode: "AI", flightNo: "AI-612", aircraft: "Airbus A321", from: "Jaipur", fromCode: "JAI", to: "Mumbai", toCode: "BOM", departure: "13:40", arrival: "15:35", duration: "1h 55m", stops: 0, economyPrice: 5250, baggageCabin: "7 kg", baggageCheckin: "20 kg", refundable: true, mealIncluded: true, seatsLeft: 6, badge: "Meal Included" },
  { id: "flt-3", airline: "Akasa Air", airlineCode: "QP", flightNo: "QP-1308", aircraft: "Boeing 737 MAX", from: "Jaipur", fromCode: "JAI", to: "Mumbai", toCode: "BOM", departure: "19:50", arrival: "21:40", duration: "1h 50m", stops: 0, economyPrice: 4799, baggageCabin: "7 kg", baggageCheckin: "15 kg", refundable: true, mealIncluded: false, seatsLeft: 12 },
  { id: "flt-4", airline: "IndiGo", airlineCode: "6E", flightNo: "6E-5142", aircraft: "Airbus A320neo", from: "Jaipur", fromCode: "JAI", to: "Delhi", toCode: "DEL", departure: "07:05", arrival: "08:00", duration: "55m", stops: 0, economyPrice: 2699, baggageCabin: "7 kg", baggageCheckin: "15 kg", refundable: true, mealIncluded: false, seatsLeft: 15, badge: "Fastest" },
  { id: "flt-5", airline: "Air India", airlineCode: "AI", flightNo: "AI-492", aircraft: "Airbus A320", from: "Jaipur", fromCode: "JAI", to: "Delhi", toCode: "DEL", departure: "17:20", arrival: "18:20", duration: "1h 00m", stops: 0, economyPrice: 3150, baggageCabin: "7 kg", baggageCheckin: "20 kg", refundable: true, mealIncluded: true, seatsLeft: 8 },
  { id: "flt-6", airline: "IndiGo", airlineCode: "6E", flightNo: "6E-6421", aircraft: "Airbus A321neo", from: "Jaipur", fromCode: "JAI", to: "Bengaluru", toCode: "BLR", departure: "08:30", arrival: "11:15", duration: "2h 45m", stops: 0, economyPrice: 5899, baggageCabin: "7 kg", baggageCheckin: "15 kg", refundable: true, mealIncluded: false, seatsLeft: 7, badge: "Non-Stop" },
  { id: "flt-7", airline: "Air India Express", airlineCode: "IX", flightNo: "IX-1284", aircraft: "Boeing 737-800", from: "Jaipur", fromCode: "JAI", to: "Bengaluru", toCode: "BLR", departure: "20:10", arrival: "22:55", duration: "2h 45m", stops: 0, economyPrice: 5549, baggageCabin: "7 kg", baggageCheckin: "15 kg", refundable: false, mealIncluded: false, seatsLeft: 11 },
  { id: "flt-8", airline: "IndiGo", airlineCode: "6E", flightNo: "6E-819", aircraft: "Airbus A320neo", from: "Jaipur", fromCode: "JAI", to: "Goa", toCode: "GOX", departure: "11:20", arrival: "13:30", duration: "2h 10m", stops: 0, economyPrice: 5299, baggageCabin: "7 kg", baggageCheckin: "15 kg", refundable: true, mealIncluded: false, seatsLeft: 5, badge: "Holiday Pick" },
  { id: "flt-9", airline: "Air India", airlineCode: "AI", flightNo: "AI-843", aircraft: "Airbus A320neo", from: "Jaipur", fromCode: "JAI", to: "Goa", toCode: "GOX", departure: "14:55", arrival: "19:10", duration: "4h 15m", stops: 1, stopCity: "Mumbai", economyPrice: 6199, baggageCabin: "7 kg", baggageCheckin: "20 kg", refundable: true, mealIncluded: true, seatsLeft: 10 },
  { id: "flt-10", airline: "IndiGo", airlineCode: "6E", flightNo: "6E-7218", aircraft: "ATR 72-600", from: "Jaipur", fromCode: "JAI", to: "Ahmedabad", toCode: "AMD", departure: "09:40", arrival: "11:05", duration: "1h 25m", stops: 0, economyPrice: 3299, baggageCabin: "7 kg", baggageCheckin: "15 kg", refundable: true, mealIncluded: false, seatsLeft: 14 },
  { id: "flt-11", airline: "IndiGo", airlineCode: "6E", flightNo: "6E-405", aircraft: "Airbus A320neo", from: "Jaipur", fromCode: "JAI", to: "Hyderabad", toCode: "HYD", departure: "16:10", arrival: "18:20", duration: "2h 10m", stops: 0, economyPrice: 4999, baggageCabin: "7 kg", baggageCheckin: "15 kg", refundable: true, mealIncluded: false, seatsLeft: 8 },
  { id: "flt-12", airline: "Air India Express", airlineCode: "IX", flightNo: "IX-1166", aircraft: "Boeing 737", from: "Jaipur", fromCode: "JAI", to: "Kolkata", toCode: "CCU", departure: "12:15", arrival: "14:35", duration: "2h 20m", stops: 0, economyPrice: 5499, baggageCabin: "7 kg", baggageCheckin: "15 kg", refundable: true, mealIncluded: false, seatsLeft: 9 },
  { id: "flt-13", airline: "IndiGo", airlineCode: "6E", flightNo: "6E-6731", aircraft: "Airbus A320neo", from: "Jaipur", fromCode: "JAI", to: "Pune", toCode: "PNQ", departure: "18:35", arrival: "20:30", duration: "1h 55m", stops: 0, economyPrice: 4899, baggageCabin: "7 kg", baggageCheckin: "15 kg", refundable: true, mealIncluded: false, seatsLeft: 10 },
  { id: "flt-14", airline: "Air India", airlineCode: "AI", flightNo: "AI-677", aircraft: "Airbus A320", from: "Jaipur", fromCode: "JAI", to: "Varanasi", toCode: "VNS", departure: "10:15", arrival: "13:55", duration: "3h 40m", stops: 1, stopCity: "Delhi", economyPrice: 5799, baggageCabin: "7 kg", baggageCheckin: "20 kg", refundable: true, mealIncluded: true, seatsLeft: 7, badge: "Dharmik Route" },
  { id: "flt-15", airline: "IndiGo", airlineCode: "6E", flightNo: "6E-5088", aircraft: "Airbus A320neo", from: "Jaipur", fromCode: "JAI", to: "Srinagar", toCode: "SXR", departure: "07:45", arrival: "11:45", duration: "4h 00m", stops: 1, stopCity: "Delhi", economyPrice: 6499, baggageCabin: "7 kg", baggageCheckin: "15 kg", refundable: true, mealIncluded: false, seatsLeft: 6 },
  { id: "flt-16", airline: "Air India Express", airlineCode: "IX", flightNo: "IX-195", aircraft: "Boeing 737 MAX", from: "Jaipur", fromCode: "JAI", to: "Dubai", toCode: "DXB", departure: "21:45", arrival: "00:10", duration: "3h 55m", stops: 0, economyPrice: 12999, baggageCabin: "7 kg", baggageCheckin: "30 kg", refundable: true, mealIncluded: true, seatsLeft: 8, badge: "International" },
];

export const FLIGHT_DESTINATIONS = Array.from(new Set(DEMO_FLIGHTS.map((f) => f.to))).sort();

export const DEMO_TRAINS: DemoTrainService[] = [
  {
    id: "trn-1", trainNo: "20977", name: "Ajmer – Delhi Cantt Vande Bharat", type: "Vande Bharat",
    from: "Jaipur", fromCode: "JP", to: "Delhi", toCode: "DEC", departure: "07:50", arrival: "11:35", duration: "3h 45m",
    days: "Mon–Tue, Thu–Sun", pantry: true, rating: 4.9, badge: "Fastest",
    classes: [
      { code: "CC", label: "AC Chair Car", fare: 960, status: "AVAILABLE", count: 32 },
      { code: "EC", label: "Exec. Chair Car", fare: 1795, status: "AVAILABLE", count: 11 },
    ],
  },
  {
    id: "trn-2", trainNo: "12016", name: "Ajmer – New Delhi Shatabdi Exp", type: "Shatabdi",
    from: "Jaipur", fromCode: "JP", to: "Delhi", toCode: "NDLS", departure: "17:45", arrival: "22:30", duration: "4h 45m",
    days: "Daily", pantry: true, rating: 4.7, badge: "Popular",
    classes: [
      { code: "CC", label: "AC Chair Car", fare: 880, status: "AVAILABLE", count: 28 },
      { code: "EC", label: "Exec. Chair Car", fare: 1620, status: "AVAILABLE", count: 9 },
    ],
  },
  {
    id: "trn-3", trainNo: "12958", name: "Swarna Jayanti Rajdhani Exp", type: "Rajdhani",
    from: "Jaipur", fromCode: "JP", to: "Delhi", toCode: "NDLS", departure: "05:30", arrival: "10:15", duration: "4h 45m",
    days: "Daily", pantry: true, rating: 4.8,
    classes: [
      { code: "3A", label: "AC 3-Tier", fare: 1090, status: "AVAILABLE", count: 19 },
      { code: "2A", label: "AC 2-Tier", fare: 1495, status: "AVAILABLE", count: 10 },
      { code: "1A", label: "AC First", fare: 2490, status: "AVAILABLE", count: 4 },
    ],
  },
  {
    id: "trn-4", trainNo: "12956", name: "Jaipur – Mumbai Central SF Exp", type: "Superfast",
    from: "Jaipur", fromCode: "JP", to: "Mumbai", toCode: "MMCT", departure: "14:00", arrival: "06:55", duration: "16h 55m",
    days: "Daily", pantry: true, rating: 4.6, badge: "Overnight",
    classes: [
      { code: "SL", label: "Sleeper", fare: 550, status: "RAC", count: 12 },
      { code: "3A", label: "AC 3-Tier", fare: 1465, status: "AVAILABLE", count: 22 },
      { code: "2A", label: "AC 2-Tier", fare: 2110, status: "AVAILABLE", count: 8 },
      { code: "1A", label: "AC First", fare: 3560, status: "AVAILABLE", count: 3 },
    ],
  },
  {
    id: "trn-5", trainNo: "12980", name: "Jaipur – Bandra Terminus SF", type: "Superfast",
    from: "Jaipur", fromCode: "JP", to: "Mumbai", toCode: "BDTS", departure: "20:20", arrival: "13:05", duration: "16h 45m",
    days: "Mon, Wed, Fri", pantry: true, rating: 4.5,
    classes: [
      { code: "SL", label: "Sleeper", fare: 540, status: "AVAILABLE", count: 18 },
      { code: "3A", label: "AC 3-Tier", fare: 1440, status: "AVAILABLE", count: 14 },
      { code: "2A", label: "AC 2-Tier", fare: 2070, status: "WL", count: 5 },
    ],
  },
  {
    id: "trn-6", trainNo: "19609", name: "Udaipur City – Yog Nagari Exp", type: "Express",
    from: "Jaipur", fromCode: "JP", to: "Udaipur", toCode: "UDZ", departure: "06:00", arrival: "13:15", duration: "7h 15m",
    days: "Daily", pantry: false, rating: 4.4,
    classes: [
      { code: "SL", label: "Sleeper", fare: 280, status: "AVAILABLE", count: 40 },
      { code: "3A", label: "AC 3-Tier", fare: 740, status: "AVAILABLE", count: 26 },
      { code: "2A", label: "AC 2-Tier", fare: 1050, status: "AVAILABLE", count: 12 },
    ],
  },
  {
    id: "trn-7", trainNo: "12991", name: "Udaipur – Jaipur Intercity SF", type: "Intercity",
    from: "Jaipur", fromCode: "JP", to: "Udaipur", toCode: "UDZ", departure: "14:15", arrival: "21:30", duration: "7h 15m",
    days: "Daily", pantry: false, rating: 4.5,
    classes: [
      { code: "CC", label: "AC Chair Car", fare: 610, status: "AVAILABLE", count: 34 },
      { code: "3A", label: "AC 3-Tier", fare: 760, status: "AVAILABLE", count: 16 },
    ],
  },
  {
    id: "trn-8", trainNo: "20979", name: "Jaipur – Udaipur Vande Bharat", type: "Vande Bharat",
    from: "Jaipur", fromCode: "JP", to: "Udaipur", toCode: "UDZ", departure: "15:45", arrival: "22:00", duration: "6h 15m",
    days: "Daily except Tue", pantry: true, rating: 4.9, badge: "Premium",
    classes: [
      { code: "CC", label: "AC Chair Car", fare: 1120, status: "AVAILABLE", count: 21 },
      { code: "EC", label: "Exec. Chair Car", fare: 2140, status: "AVAILABLE", count: 8 },
    ],
  },
  {
    id: "trn-9", trainNo: "12468", name: "Leelan SF Express (Jaisalmer)", type: "Superfast",
    from: "Jaipur", fromCode: "JP", to: "Jaisalmer", toCode: "JSM", departure: "16:35", arrival: "04:50", duration: "12h 15m",
    days: "Daily", pantry: true, rating: 4.5, badge: "Desert Route",
    classes: [
      { code: "SL", label: "Sleeper", fare: 410, status: "AVAILABLE", count: 30 },
      { code: "3A", label: "AC 3-Tier", fare: 1080, status: "AVAILABLE", count: 17 },
      { code: "2A", label: "AC 2-Tier", fare: 1540, status: "AVAILABLE", count: 7 },
    ],
  },
  {
    id: "trn-10", trainNo: "22977", name: "Jaipur – Jodhpur SF Express", type: "Superfast",
    from: "Jaipur", fromCode: "JP", to: "Jodhpur", toCode: "JU", departure: "06:05", arrival: "11:00", duration: "4h 55m",
    days: "Daily", pantry: false, rating: 4.6,
    classes: [
      { code: "CC", label: "AC Chair Car", fare: 520, status: "AVAILABLE", count: 29 },
      { code: "3A", label: "AC 3-Tier", fare: 640, status: "AVAILABLE", count: 22 },
      { code: "SL", label: "Sleeper", fare: 245, status: "AVAILABLE", count: 44 },
    ],
  },
  {
    id: "trn-11", trainNo: "19609-HW", name: "Yoga Express (Haridwar)", type: "Express",
    from: "Jaipur", fromCode: "JP", to: "Haridwar", toCode: "HW", departure: "21:10", arrival: "08:30", duration: "11h 20m",
    days: "Daily", pantry: false, rating: 4.6, badge: "Dharmik Special",
    classes: [
      { code: "SL", label: "Sleeper", fare: 380, status: "RAC", count: 9 },
      { code: "3A", label: "AC 3-Tier", fare: 1015, status: "AVAILABLE", count: 16 },
      { code: "2A", label: "AC 2-Tier", fare: 1460, status: "AVAILABLE", count: 6 },
    ],
  },
  {
    id: "trn-12", trainNo: "12957", name: "Swarna Jayanti Rajdhani (AMD)", type: "Rajdhani",
    from: "Jaipur", fromCode: "JP", to: "Ahmedabad", toCode: "ADI", departure: "00:35", arrival: "09:40", duration: "9h 05m",
    days: "Daily", pantry: true, rating: 4.8,
    classes: [
      { code: "3A", label: "AC 3-Tier", fare: 1290, status: "AVAILABLE", count: 20 },
      { code: "2A", label: "AC 2-Tier", fare: 1840, status: "AVAILABLE", count: 9 },
      { code: "1A", label: "AC First", fare: 3090, status: "AVAILABLE", count: 3 },
    ],
  },
  {
    id: "trn-13", trainNo: "12987", name: "Sealdah – Ajmer SF (Agra Fort)", type: "Superfast",
    from: "Jaipur", fromCode: "JP", to: "Agra", toCode: "AF", departure: "14:40", arrival: "18:55", duration: "4h 15m",
    days: "Daily", pantry: true, rating: 4.4,
    classes: [
      { code: "SL", label: "Sleeper", fare: 210, status: "AVAILABLE", count: 35 },
      { code: "3A", label: "AC 3-Tier", fare: 555, status: "AVAILABLE", count: 18 },
      { code: "2A", label: "AC 2-Tier", fare: 790, status: "AVAILABLE", count: 11 },
    ],
  },
  {
    id: "trn-14", trainNo: "14864", name: "Marudhar Express (Varanasi)", type: "Express",
    from: "Jaipur", fromCode: "JP", to: "Varanasi", toCode: "BSB", departure: "13:55", arrival: "06:30", duration: "16h 35m",
    days: "Tue, Fri, Sun", pantry: false, rating: 4.5, badge: "Kashi Route",
    classes: [
      { code: "SL", label: "Sleeper", fare: 465, status: "AVAILABLE", count: 24 },
      { code: "3A", label: "AC 3-Tier", fare: 1245, status: "AVAILABLE", count: 14 },
      { code: "2A", label: "AC 2-Tier", fare: 1790, status: "RAC", count: 5 },
    ],
  },
  {
    id: "trn-15", trainNo: "12414", name: "Pooja SF Express (Katra / Jammu)", type: "Superfast",
    from: "Jaipur", fromCode: "JP", to: "Katra", toCode: "SVDK", departure: "16:10", arrival: "07:05", duration: "14h 55m",
    days: "Daily", pantry: true, rating: 4.7, badge: "Vaishno Devi",
    classes: [
      { code: "SL", label: "Sleeper", fare: 490, status: "RAC", count: 10 },
      { code: "3A", label: "AC 3-Tier", fare: 1320, status: "AVAILABLE", count: 15 },
      { code: "2A", label: "AC 2-Tier", fare: 1910, status: "AVAILABLE", count: 7 },
    ],
  },
  {
    id: "trn-16", trainNo: "12976", name: "Jaipur – Mysuru SF Express", type: "Superfast",
    from: "Jaipur", fromCode: "JP", to: "Bengaluru", toCode: "SBC", departure: "19:35", arrival: "12:15", duration: "40h 40m",
    days: "Mon, Wed", pantry: true, rating: 4.5,
    classes: [
      { code: "SL", label: "Sleeper", fare: 860, status: "AVAILABLE", count: 28 },
      { code: "3A", label: "AC 3-Tier", fare: 2240, status: "AVAILABLE", count: 19 },
      { code: "2A", label: "AC 2-Tier", fare: 3250, status: "AVAILABLE", count: 8 },
    ],
  },
];

export const TRAIN_DESTINATIONS = Array.from(new Set(DEMO_TRAINS.map((t) => t.to))).sort();
