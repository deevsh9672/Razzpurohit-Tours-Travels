import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, AuthError } from "@/lib/auth";
import { logActivity } from "@/lib/audit";
import { dispatchBookingAlert } from "@/lib/notifications";

export async function GET(req: Request) {
  try {
    await requireRole(["OWNER", "STAFF"]);
    const url = new URL(req.url);
    const status = url.searchParams.get("status") || "";
    const serviceType = url.searchParams.get("serviceType") || "";
    const q = (url.searchParams.get("q") || "").trim();

    const where: Record<string, unknown> = {};
    if (["NEW", "CONTACTED", "CONFIRMED", "COMPLETED", "CANCELLED"].includes(status)) where.status = status;
    if (["CAB", "FLIGHT", "TRAIN", "BUS", "HOTEL", "TOUR", "CUSTOM_TRIP"].includes(serviceType)) {
      where.serviceType = serviceType;
    }
    if (q) {
      where.OR = [
        { referenceId: { contains: q } },
        { customerName: { contains: q } },
        { customerPhone: { contains: q } },
        { pickupLocation: { contains: q } },
        { dropLocation: { contains: q } },
      ];
    }

    const [bookings, drivers, vehicles] = await Promise.all([
      prisma.booking.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 150,
        include: {
          driver: { include: { user: { select: { name: true, phone: true } } } },
          vehicle: { select: { id: true, registrationNo: true, model: true } },
          notes: { orderBy: { createdAt: "desc" }, take: 5, include: { author: { select: { name: true } } } },
          package: { select: { titleEn: true } },
        },
      }),
      prisma.driver.findMany({
        where: { isActive: true },
        include: { user: { select: { name: true, phone: true } } },
      }),
      prisma.vehicle.findMany({ where: { isActive: true }, orderBy: { registrationNo: "asc" } }),
    ]);

    return NextResponse.json({
      bookings: bookings.map((b) => ({
        ...b,
        subtotalAmount: b.subtotalAmount ? Number(b.subtotalAmount) : null,
        totalAmount: b.totalAmount ? Number(b.totalAmount) : null,
        gstAmount: b.gstAmount ? Number(b.gstAmount) : null,
        discountAmount: b.discountAmount ? Number(b.discountAmount) : null,
        paidAmount: Number(b.paidAmount),
        advanceAmount: b.advanceAmount ? Number(b.advanceAmount) : null,
      })),
      drivers,
      vehicles,
    });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Failed to load bookings" }, { status: 500 });
  }
}

const patchBookingSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["NEW", "CONTACTED", "CONFIRMED", "COMPLETED", "CANCELLED"]).optional(),
  paymentStatus: z.enum(["QUOTE_PENDING", "UNPAID", "PARTIAL", "PAID", "REFUNDED"]).optional(),
  driverId: z.string().nullable().optional(),
  vehicleId: z.string().nullable().optional(),
  totalAmount: z.coerce.number().min(0).nullable().optional(),
  paidAmount: z.coerce.number().min(0).optional(),
  note: z.string().max(1000).optional(),
});

export async function PATCH(req: Request) {
  try {
    const admin = await requireRole(["OWNER", "STAFF"]);
    const parsed = patchBookingSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });

    const { id, note, ...fields } = parsed.data;
    const prev = await prisma.booking.findUnique({ where: { id } });
    if (!prev) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

    const updated = await prisma.booking.update({
      where: { id },
      data: {
        ...(fields.status !== undefined ? { status: fields.status } : {}),
        ...(fields.paymentStatus !== undefined ? { paymentStatus: fields.paymentStatus } : {}),
        ...(fields.driverId !== undefined ? { driverId: fields.driverId || null } : {}),
        ...(fields.vehicleId !== undefined ? { vehicleId: fields.vehicleId || null } : {}),
        ...(fields.totalAmount !== undefined ? { totalAmount: fields.totalAmount, subtotalAmount: fields.totalAmount } : {}),
        ...(fields.paidAmount !== undefined ? { paidAmount: fields.paidAmount } : {}),
        ...(fields.status === "CANCELLED" ? { cancelledAt: new Date() } : {}),
        ...(fields.status === "COMPLETED" ? { completedAt: new Date() } : {}),
      },
      include: {
        driver: { include: { user: { select: { name: true, phone: true } } } },
        vehicle: { select: { registrationNo: true, model: true } },
      },
    });

    if (note?.trim()) {
      await prisma.bookingNote.create({
        data: { bookingId: id, authorId: admin.id, content: note.trim(), isSystem: false },
      });
    }

    await logActivity({
      userId: admin.id,
      role: admin.role,
      action: "BOOKING_UPDATED",
      entityType: "Booking",
      entityId: id,
      details: { referenceId: updated.referenceId, status: updated.status, driverId: updated.driverId },
    });

    if (fields.status === "CONFIRMED" && prev.status !== "CONFIRMED") {
      dispatchBookingAlert({
        event: "CONFIRMED",
        referenceId: updated.referenceId,
        customerName: updated.customerName,
        customerPhone: updated.customerPhone,
        customerEmail: updated.customerEmail,
        serviceType: updated.serviceType,
        summary: `Your booking is CONFIRMED. Total: ${updated.totalAmount ? `INR ${Number(updated.totalAmount)}` : "Quote shared separately"}.`,
      }).catch(() => undefined);
    }

    if (fields.driverId && fields.driverId !== prev.driverId && updated.driver) {
      dispatchBookingAlert({
        event: "DRIVER_ASSIGNED",
        referenceId: updated.referenceId,
        customerName: updated.customerName,
        customerPhone: updated.customerPhone,
        customerEmail: updated.customerEmail,
        serviceType: updated.serviceType,
        summary: `Driver: ${updated.driver.user.name} (${updated.driver.user.phone || "—"}).`,
        extraText: updated.vehicle
          ? `Vehicle: ${updated.vehicle.model} (${updated.vehicle.registrationNo})`
          : undefined,
      }).catch(() => undefined);
    }

    return NextResponse.json({ booking: updated });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
