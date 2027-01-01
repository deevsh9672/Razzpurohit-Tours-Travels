import type { CabTripType } from "./domain-types";

export interface RateCard {
  ratePerKm: number | null;
  minKmPerDay: number | null;
  driverAllowancePerDay: number | null;
  nightCharge: number | null;
  nightStartHour: number;
  nightEndHour: number;
  airportBaseFare: number | null;
  localPackage8h80km: number | null;
}

export interface FareCalculationInput {
  tripType: CabTripType;
  distanceKm?: number | null;
  days: number;
  pickupTime?: string | null;
  rateCard: RateCard;
  gstEnabled?: boolean;
  gstRate?: number;
}

export interface FareEstimateResult {
  hasConfiguredRates: boolean;
  mode: "ESTIMATED" | "GET_QUOTE";
  reason?: string;
  baseFare: number;
  billableKm: number;
  ratePerKm: number | null;
  driverAllowance: number;
  nightCharge: number;
  nightChargeApplied: boolean;
  subtotal: number;
  gstRate: number;
  gstAmount: number;
  totalEstimated: number;
  separateChargesNote: string;
}

function isNightTime(pickupTime: string | null | undefined, startHour: number, endHour: number): boolean {
  if (!pickupTime) return false;
  const match = /^(\d{1,2}):(\d{2})/.exec(pickupTime.trim());
  if (!match) return false;
  const hour = Number(match[1]);
  if (Number.isNaN(hour) || hour < 0 || hour > 23) return false;
  if (startHour > endHour) {
    return hour >= startHour || hour < endHour;
  }
  return hour >= startHour && hour < endHour;
}

export function calculateCabFare(input: FareCalculationInput): FareEstimateResult {
  const { tripType, rateCard, days } = input;
  const safeDays = Math.max(1, Math.min(60, Math.floor(days || 1)));
  const separateChargesNote = "Toll tax, parking charges & interstate permits are extra at actuals.";
  const nightApplied = isNightTime(input.pickupTime, rateCard.nightStartHour, rateCard.nightEndHour);
  const nightFee = nightApplied && rateCard.nightCharge && rateCard.nightCharge > 0 ? rateCard.nightCharge : 0;
  const gstRate = input.gstEnabled && input.gstRate && input.gstRate > 0 ? input.gstRate : 0;

  if (tripType === "AIRPORT") {
    if (!rateCard.airportBaseFare || rateCard.airportBaseFare <= 0) {
      return emptyQuote("Airport transfer rate not configured yet — request a custom quote.", separateChargesNote);
    }
    const baseFare = round2(rateCard.airportBaseFare);
    const subtotal = round2(baseFare + nightFee);
    const gstAmount = round2((subtotal * gstRate) / 100);
    return {
      hasConfiguredRates: true,
      mode: "ESTIMATED",
      baseFare,
      billableKm: 0,
      ratePerKm: null,
      driverAllowance: 0,
      nightCharge: round2(nightFee),
      nightChargeApplied: nightFee > 0,
      subtotal,
      gstRate,
      gstAmount,
      totalEstimated: round2(subtotal + gstAmount),
      separateChargesNote,
    };
  }

  if (tripType === "LOCAL") {
    if (!rateCard.localPackage8h80km || rateCard.localPackage8h80km <= 0) {
      return emptyQuote("Local 8hr/80km package rate not configured yet — request a custom quote.", separateChargesNote);
    }
    const baseFare = round2(rateCard.localPackage8h80km);
    const subtotal = round2(baseFare + nightFee);
    const gstAmount = round2((subtotal * gstRate) / 100);
    return {
      hasConfiguredRates: true,
      mode: "ESTIMATED",
      baseFare,
      billableKm: 80,
      ratePerKm: rateCard.ratePerKm,
      driverAllowance: 0,
      nightCharge: round2(nightFee),
      nightChargeApplied: nightFee > 0,
      subtotal,
      gstRate,
      gstAmount,
      totalEstimated: round2(subtotal + gstAmount),
      separateChargesNote,
    };
  }

  if (!rateCard.ratePerKm || rateCard.ratePerKm <= 0) {
    return emptyQuote("Per-km rate not configured yet — request a custom quote.", separateChargesNote);
  }
  const distanceKm = Number(input.distanceKm ?? 0);
  if (!distanceKm || distanceKm <= 0) {
    return emptyQuote("Enter approximate route distance to calculate an estimate.", separateChargesNote);
  }

  const rawKm = tripType === "ONE_WAY" ? distanceKm : distanceKm * 2;
  const minKmTotal =
    tripType === "ONE_WAY"
      ? rateCard.minKmPerDay ?? 0
      : (rateCard.minKmPerDay ?? 0) * safeDays;
  const billableKm = Math.max(rawKm, minKmTotal);

  const baseFare = round2(billableKm * rateCard.ratePerKm);
  const driverAllowance =
    rateCard.driverAllowancePerDay && rateCard.driverAllowancePerDay > 0
      ? round2(rateCard.driverAllowancePerDay * safeDays)
      : 0;
  const subtotal = round2(baseFare + driverAllowance + nightFee);
  const gstAmount = round2((subtotal * gstRate) / 100);

  return {
    hasConfiguredRates: true,
    mode: "ESTIMATED",
    baseFare,
    billableKm: round2(billableKm),
    ratePerKm: rateCard.ratePerKm,
    driverAllowance,
    nightCharge: round2(nightFee),
    nightChargeApplied: nightFee > 0,
    subtotal,
    gstRate,
    gstAmount,
    totalEstimated: round2(subtotal + gstAmount),
    separateChargesNote,
  };
}

function emptyQuote(reason: string, separateChargesNote: string): FareEstimateResult {
  return {
    hasConfiguredRates: false,
    mode: "GET_QUOTE",
    reason,
    baseFare: 0,
    billableKm: 0,
    ratePerKm: null,
    driverAllowance: 0,
    nightCharge: 0,
    nightChargeApplied: false,
    subtotal: 0,
    gstRate: 0,
    gstAmount: 0,
    totalEstimated: 0,
    separateChargesNote,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
