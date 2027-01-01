import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, AuthError } from "@/lib/auth";
import { sanitizeCsvCell, formatDateIN } from "@/lib/utils";

export async function GET() {
  try {
    await requireRole(["OWNER", "STAFF"]);
    const rows = await prisma.booking.findMany({ orderBy: { createdAt: "desc" } });

    const header = [
      "Reference ID",
      "Service",
      "Cab Type",
      "Status",
      "Payment Status",
      "Customer",
      "Phone",
      "Email",
      "From",
      "To",
      "Travel Date",
      "Passengers",
      "Total INR",
      "Paid INR",
      "Created At",
    ].join(",");

    const lines = rows.map((b) =>
      [
        b.referenceId,
        b.serviceType,
        b.cabTripType ?? "",
        b.status,
        b.paymentStatus,
        b.customerName,
        b.customerPhone,
        b.customerEmail ?? "",
        b.pickupLocation ?? "",
        b.dropLocation ?? "",
        b.pickupDate ? formatDateIN(b.pickupDate) : "",
        b.passengers,
        b.totalAmount ? Number(b.totalAmount) : "",
        Number(b.paidAmount),
        formatDateIN(b.createdAt),
      ]
        .map(sanitizeCsvCell)
        .join(",")
    );

    const csv = [header, ...lines].join("\r\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="razzpurohit-bookings-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
