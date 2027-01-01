import { describe, expect, it } from "vitest";
import { calculateCabFare } from "@/lib/fare";

const nullRates = {
  ratePerKm: null,
  minKmPerDay: null,
  driverAllowancePerDay: null,
  nightCharge: null,
  nightStartHour: 22,
  nightEndHour: 6,
  airportBaseFare: null,
  localPackage8h80km: null,
};

const configuredRates = {
  ratePerKm: 12,
  minKmPerDay: 250,
  driverAllowancePerDay: 300,
  nightCharge: 250,
  nightStartHour: 22,
  nightEndHour: 6,
  airportBaseFare: 600,
  localPackage8h80km: 1800,
};

describe("Cab fare calculator", () => {
  it("returns GET_QUOTE when rates are not configured (never invents prices)", () => {
    const res = calculateCabFare({
      tripType: "ONE_WAY",
      distanceKm: 150,
      days: 1,
      rateCard: nullRates,
    });
    expect(res.mode).toBe("GET_QUOTE");
    expect(res.hasConfiguredRates).toBe(false);
    expect(res.totalEstimated).toBe(0);
    expect(res.separateChargesNote).toMatch(/toll/i);
  });

  it("calculates round-trip with minimum km/day, driver allowance, night charge, and GST", () => {
    const res = calculateCabFare({
      tripType: "ROUND_TRIP",
      distanceKm: 100, // 200km round trip < 250km min/day
      days: 1,
      pickupTime: "23:30",
      rateCard: configuredRates,
      gstEnabled: true,
      gstRate: 5,
    });
    expect(res.mode).toBe("ESTIMATED");
    expect(res.billableKm).toBe(250);
    expect(res.baseFare).toBe(3000);
    expect(res.driverAllowance).toBe(300);
    expect(res.nightCharge).toBe(250);
    expect(res.subtotal).toBe(3550);
    expect(res.gstAmount).toBe(177.5);
    expect(res.totalEstimated).toBe(3727.5);
  });

  it("applies flat airport fare without night fee during daytime", () => {
    const res = calculateCabFare({
      tripType: "AIRPORT",
      days: 1,
      pickupTime: "10:00",
      rateCard: configuredRates,
    });
    expect(res.baseFare).toBe(600);
    expect(res.nightCharge).toBe(0);
    expect(res.totalEstimated).toBe(600);
  });
});
