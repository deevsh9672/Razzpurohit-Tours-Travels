import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getBrandConfig } from "@/lib/settings";
import { generateBookingPdfBuffer } from "@/lib/pdf";
import { formatDateIN } from "@/lib/utils";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const referenceId = (url.searchParams.get("referenceId") || "").toUpperCase().trim();
    const phone = (url.searchParams.get("phone") || "").replace(/\D/g, "").slice(-10);
    const rawType = (url.searchParams.get("type") || "QUOTATION").toUpperCase();
    const docType = (["QUOTATION", "INVOICE", "RECEIPT"].includes(rawType) ? rawType : "QUOTATION") as
      | "QUOTATION"
      | "INVOICE"
      | "RECEIPT";

    if (!referenceId) {
      return NextResponse.json({ error: "Missing referenceId" }, { status: 400 });
    }

    const session = await getSessionUser();
    const booking = await prisma.booking.findUnique({ where: { referenceId } });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const isAdmin = session?.role === "OWNER" || session?.role === "STAFF";
    const isOwnerCustomer = session && booking.userId === session.id;
    const matchesPhone = phone.length === 10 && booking.customerPhone === phone;
    if (!isAdmin && !isOwnerCustomer && !matchesPhone) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const brand = await getBrandConfig();
    const docNumber = `${docType.slice(0, 3)}-${booking.referenceId}`;
    const pdfBuffer = generateBookingPdfBuffer(
      {
        docType,
        docNumber,
        referenceId: booking.referenceId,
        serviceType: booking.serviceType,
        customerName: booking.customerName,
        customerPhone: booking.customerPhone,
        customerEmail: booking.customerEmail,
        pickupLocation: booking.pickupLocation,
        dropLocation: booking.dropLocation,
        pickupDate: booking.pickupDate ? formatDateIN(booking.pickupDate) : null,
        returnDate: booking.returnDate ? formatDateIN(booking.returnDate) : null,
        passengers: booking.passengers,
        status: booking.status,
        subtotalAmount: booking.subtotalAmount ? Number(booking.subtotalAmount) : null,
        discountAmount: booking.discountAmount ? Number(booking.discountAmount) : null,
        gstEnabled: brand.gstEnabled,
        gstRate: booking.gstRate ? Number(booking.gstRate) : brand.gstRate,
        gstAmount: booking.gstAmount ? Number(booking.gstAmount) : null,
        totalAmount: booking.totalAmount ? Number(booking.totalAmount) : null,
        paidAmount: Number(booking.paidAmount),
        createdAt: formatDateIN(new Date()),
      },
      brand
    );

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${docNumber}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to generate PDF" }, { status: 500 });
  }
}
