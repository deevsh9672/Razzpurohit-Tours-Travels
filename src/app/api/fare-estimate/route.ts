import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fareEstimateInputSchema } from "@/lib/validators";
import { calculateCabFare } from "@/lib/fare";
import { getBrandConfig } from "@/lib/settings";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`fare:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = fareEstimateInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const brand = await getBrandConfig();
    let category = null;
    try {
      category = await prisma.vehicleCategory.findUnique({
        where: { id: parsed.data.vehicleCategoryId },
      });
    } catch {
      category = null;
    }

    if (!category) {
      return NextResponse.json({
        estimate: calculateCabFare({
          tripType: parsed.data.cabTripType,
          distanceKm: parsed.data.distanceKm,
          days: parsed.data.days,
          pickupTime: parsed.data.pickupTime,
          rateCard: {
            ratePerKm: null,
            minKmPerDay: null,
            driverAllowancePerDay: null,
            nightCharge: null,
            nightStartHour: 22,
            nightEndHour: 6,
            airportBaseFare: null,
            localPackage8h80km: null,
          },
          gstEnabled: brand.gstEnabled,
          gstRate: brand.gstRate,
        }),
      });
    }

    const estimate = calculateCabFare({
      tripType: parsed.data.cabTripType,
      distanceKm: parsed.data.distanceKm,
      days: parsed.data.days,
      pickupTime: parsed.data.pickupTime,
      rateCard: {
        ratePerKm: category.ratePerKm ? Number(category.ratePerKm) : null,
        minKmPerDay: category.minKmPerDay,
        driverAllowancePerDay: category.driverAllowancePerDay ? Number(category.driverAllowancePerDay) : null,
        nightCharge: category.nightCharge ? Number(category.nightCharge) : null,
        nightStartHour: category.nightStartHour,
        nightEndHour: category.nightEndHour,
        airportBaseFare: category.airportBaseFare ? Number(category.airportBaseFare) : null,
        localPackage8h80km: category.localPackage8h80km ? Number(category.localPackage8h80km) : null,
      },
      gstEnabled: brand.gstEnabled,
      gstRate: brand.gstRate,
    });

    return NextResponse.json({ estimate });
  } catch {
    return NextResponse.json({ error: "Unable to calculate estimate" }, { status: 500 });
  }
}
