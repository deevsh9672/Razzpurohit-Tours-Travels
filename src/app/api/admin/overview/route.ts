import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, AuthError } from "@/lib/auth";

export async function GET() {
  try {
    await requireRole(["OWNER", "STAFF"]);
    const in30Days = new Date(Date.now() + 30 * 86_400_000);

    const [
      totalBookings,
      newCount,
      confirmedCount,
      completedCount,
      cancelledCount,
      pendingFollowUps,
      pendingReviews,
      chatLeads,
      paidPayments,
      expensesAgg,
      expiringVehicles,
      expiringDrivers,
      recentActivity,
    ] = await Promise.all([
      prisma.booking.count(),
      prisma.booking.count({ where: { status: "NEW" } }),
      prisma.booking.count({ where: { status: "CONFIRMED" } }),
      prisma.booking.count({ where: { status: "COMPLETED" } }),
      prisma.booking.count({ where: { status: "CANCELLED" } }),
      prisma.customerFollowUp.count({ where: { status: "PENDING" } }),
      prisma.review.count({ where: { isApproved: false } }),
      prisma.chatLead.count({ where: { status: { in: ["NEW", "CONTACT_FORM"] } } }),
      prisma.payment.aggregate({ where: { status: "VERIFIED" }, _sum: { amount: true } }),
      prisma.expense.aggregate({ _sum: { amount: true } }),
      prisma.vehicle.findMany({
        where: {
          isActive: true,
          OR: [
            { rcExpiry: { lte: in30Days } },
            { insuranceExpiry: { lte: in30Days } },
            { permitExpiry: { lte: in30Days } },
            { fitnessExpiry: { lte: in30Days } },
          ],
        },
        select: { id: true, registrationNo: true, model: true, rcExpiry: true, insuranceExpiry: true, permitExpiry: true, fitnessExpiry: true },
      }),
      prisma.driver.findMany({
        where: { isActive: true, licenseExpiry: { lte: in30Days } },
        include: { user: { select: { name: true, phone: true } } },
      }),
      prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 15, include: { user: { select: { name: true } } } }),
    ]);

    return NextResponse.json({
      stats: {
        totalBookings,
        newCount,
        confirmedCount,
        completedCount,
        cancelledCount,
        pendingFollowUps,
        pendingReviews,
        chatLeads,
        revenueVerified: Number(paidPayments._sum.amount ?? 0),
        totalExpenses: Number(expensesAgg._sum.amount ?? 0),
      },
      alerts: {
        vehicles: expiringVehicles,
        drivers: expiringDrivers,
      },
      recentActivity,
    });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Database unavailable or error loading overview." }, { status: 500 });
  }
}
