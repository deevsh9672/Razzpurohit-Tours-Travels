import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, hashPassword, AuthError } from "@/lib/auth";
import { logActivity } from "@/lib/audit";

export async function GET() {
  try {
    await requireRole(["OWNER", "STAFF"]);
    const [categories, vehicles, drivers] = await Promise.all([
      prisma.vehicleCategory.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.vehicle.findMany({ include: { category: { select: { nameEn: true } } }, orderBy: { createdAt: "desc" } }),
      prisma.driver.findMany({
        include: { user: { select: { id: true, name: true, email: true, phone: true, isActive: true } } },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    return NextResponse.json({
      categories: categories.map((c) => ({
        ...c,
        ratePerKm: c.ratePerKm ? Number(c.ratePerKm) : null,
        driverAllowancePerDay: c.driverAllowancePerDay ? Number(c.driverAllowancePerDay) : null,
        nightCharge: c.nightCharge ? Number(c.nightCharge) : null,
        airportBaseFare: c.airportBaseFare ? Number(c.airportBaseFare) : null,
        localPackage8h80km: c.localPackage8h80km ? Number(c.localPackage8h80km) : null,
      })),
      vehicles,
      drivers,
    });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Failed to load fleet" }, { status: 500 });
  }
}

const vehicleSchema = z.object({
  entity: z.literal("vehicle"),
  registrationNo: z.string().trim().min(4).max(40),
  model: z.string().trim().min(2).max(120),
  categoryId: z.string().min(1),
  seatingCapacity: z.coerce.number().int().min(2).max(60).default(4),
  rcExpiry: z.string().optional().or(z.literal("")),
  insuranceExpiry: z.string().optional().or(z.literal("")),
  permitExpiry: z.string().optional().or(z.literal("")),
  fitnessExpiry: z.string().optional().or(z.literal("")),
});

const driverSchema = z.object({
  entity: z.literal("driver"),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(10).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  password: z.string().min(8).max(100),
  licenseNumber: z.string().trim().min(4).max(80),
  licenseExpiry: z.string().optional().or(z.literal("")),
});

const rateSchema = z.object({
  entity: z.literal("rate"),
  id: z.string().min(1),
  ratePerKm: z.coerce.number().min(0).nullable().optional(),
  minKmPerDay: z.coerce.number().int().min(0).nullable().optional(),
  driverAllowancePerDay: z.coerce.number().min(0).nullable().optional(),
  nightCharge: z.coerce.number().min(0).nullable().optional(),
  airportBaseFare: z.coerce.number().min(0).nullable().optional(),
  localPackage8h80km: z.coerce.number().min(0).nullable().optional(),
});

export async function POST(req: Request) {
  try {
    const admin = await requireRole(["OWNER", "STAFF"]);
    const body = await req.json();

    if (body?.entity === "vehicle") {
      const p = vehicleSchema.safeParse(body);
      if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message || "Invalid vehicle" }, { status: 400 });
      const v = await prisma.vehicle.create({
        data: {
          registrationNo: p.data.registrationNo.toUpperCase(),
          model: p.data.model,
          categoryId: p.data.categoryId,
          seatingCapacity: p.data.seatingCapacity,
          rcExpiry: p.data.rcExpiry ? new Date(p.data.rcExpiry) : null,
          insuranceExpiry: p.data.insuranceExpiry ? new Date(p.data.insuranceExpiry) : null,
          permitExpiry: p.data.permitExpiry ? new Date(p.data.permitExpiry) : null,
          fitnessExpiry: p.data.fitnessExpiry ? new Date(p.data.fitnessExpiry) : null,
        },
      });
      await logActivity({ userId: admin.id, role: admin.role, action: "VEHICLE_CREATED", entityType: "Vehicle", entityId: v.id });
      return NextResponse.json({ vehicle: v }, { status: 201 });
    }

    if (body?.entity === "driver") {
      const p = driverSchema.safeParse(body);
      if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message || "Invalid driver" }, { status: 400 });
      const passwordHash = await hashPassword(p.data.password);
      const user = await prisma.user.create({
        data: {
          role: "DRIVER",
          name: p.data.name,
          phone: p.data.phone.replace(/\D/g, "").slice(-10),
          email: p.data.email || null,
          passwordHash,
        },
      });
      const driver = await prisma.driver.create({
        data: {
          userId: user.id,
          licenseNumber: p.data.licenseNumber.toUpperCase(),
          licenseExpiry: p.data.licenseExpiry ? new Date(p.data.licenseExpiry) : null,
        },
      });
      await logActivity({ userId: admin.id, role: admin.role, action: "DRIVER_CREATED", entityType: "Driver", entityId: driver.id });
      return NextResponse.json({ driver }, { status: 201 });
    }

    if (body?.entity === "rate") {
      const p = rateSchema.safeParse(body);
      if (!p.success) return NextResponse.json({ error: "Invalid rate card" }, { status: 400 });
      const updated = await prisma.vehicleCategory.update({
        where: { id: p.data.id },
        data: {
          ratePerKm: p.data.ratePerKm || null,
          minKmPerDay: p.data.minKmPerDay || null,
          driverAllowancePerDay: p.data.driverAllowancePerDay || null,
          nightCharge: p.data.nightCharge || null,
          airportBaseFare: p.data.airportBaseFare || null,
          localPackage8h80km: p.data.localPackage8h80km || null,
        },
      });
      await logActivity({ userId: admin.id, role: admin.role, action: "RATE_UPDATED", entityType: "VehicleCategory", entityId: updated.id });
      return NextResponse.json({ category: updated });
    }

    return NextResponse.json({ error: "Unknown entity" }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Fleet operation failed" }, { status: 500 });
  }
}
