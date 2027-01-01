import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, AuthError } from "@/lib/auth";

export async function GET() {
  try {
    const user = await requireRole(["DRIVER", "OWNER"]);
    const driver = await prisma.driver.findUnique({ where: { userId: user.id } });
    if (!driver) {
      return NextResponse.json({ driver: null, trips: [] });
    }
    const trips = await prisma.booking.findMany({
      where: { driverId: driver.id, status: { in: ["CONFIRMED", "COMPLETED"] } },
      orderBy: [{ status: "asc" }, { pickupDate: "asc" }],
      include: { vehicle: { select: { registrationNo: true, model: true } } },
    });
    return NextResponse.json({ driver, trips });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Failed to load trips" }, { status: 500 });
  }
}

const tripActionSchema = z.object({
  bookingId: z.string().min(1),
  action: z.enum(["START", "END", "LOCATION"]),
  odometer: z.coerce.number().int().min(0).max(2_000_000).optional(),
  consent: z.boolean().optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  accuracy: z.coerce.number().min(0).max(5000).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireRole(["DRIVER", "OWNER"]);
    const parsed = tripActionSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid trip action" }, { status: 400 });

    const driver = await prisma.driver.findUnique({ where: { userId: user.id } });
    if (!driver) return NextResponse.json({ error: "Driver profile missing" }, { status: 404 });

    const booking = await prisma.booking.findUnique({ where: { id: parsed.data.bookingId } });
    if (!booking || booking.driverId !== driver.id) {
      return NextResponse.json({ error: "Trip not assigned to you" }, { status: 403 });
    }

    if (parsed.data.action === "START") {
      await prisma.$transaction([
        prisma.booking.update({
          where: { id: booking.id },
          data: {
            startedAt: new Date(),
            startOdometer: parsed.data.odometer ?? booking.startOdometer,
            locationConsentAt: parsed.data.consent ? new Date() : null,
          },
        }),
        prisma.driver.update({
          where: { id: driver.id },
          data: { status: "ON_TRIP", sharingConsent: Boolean(parsed.data.consent) },
        }),
      ]);
      return NextResponse.json({ ok: true });
    }

    if (parsed.data.action === "END") {
      await prisma.$transaction([
        prisma.booking.update({
          where: { id: booking.id },
          data: {
            completedAt: new Date(),
            endOdometer: parsed.data.odometer ?? booking.endOdometer,
            status: "COMPLETED",
          },
        }),
        prisma.driver.update({
          where: { id: driver.id },
          data: { status: "AVAILABLE", sharingConsent: false },
        }),
      ]);
      return NextResponse.json({ ok: true });
    }

    // LOCATION sharing requires explicit consent + active started trip
    if (parsed.data.action === "LOCATION") {
      if (!parsed.data.consent || !booking.startedAt || booking.completedAt) {
        return NextResponse.json(
          { error: "Location sharing is allowed only during active trips with explicit consent." },
          { status: 400 }
        );
      }
      if (parsed.data.lat === undefined || parsed.data.lng === undefined) {
        return NextResponse.json({ error: "Missing coordinates" }, { status: 400 });
      }
      await prisma.$transaction([
        prisma.tripLocationLog.create({
          data: {
            bookingId: booking.id,
            driverId: driver.id,
            lat: parsed.data.lat,
            lng: parsed.data.lng,
            accuracy: parsed.data.accuracy ?? null,
          },
        }),
        prisma.driver.update({
          where: { id: driver.id },
          data: {
            sharingConsent: true,
            lastLat: parsed.data.lat,
            lastLng: parsed.data.lng,
            lastLocationAt: new Date(),
          },
        }),
      ]);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Trip update failed" }, { status: 500 });
  }
}
