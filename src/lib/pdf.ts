import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { BrandConfig } from "./settings";

export interface BookingPdfData {
  docType: "QUOTATION" | "INVOICE" | "RECEIPT";
  docNumber: string;
  referenceId: string;
  serviceType: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  pickupLocation?: string | null;
  dropLocation?: string | null;
  pickupDate?: string | null;
  returnDate?: string | null;
  passengers: number;
  status: string;
  subtotalAmount?: number | null;
  discountAmount?: number | null;
  gstEnabled: boolean;
  gstRate?: number | null;
  gstAmount?: number | null;
  totalAmount?: number | null;
  paidAmount: number;
  notes?: string | null;
  createdAt: string;
}

export function generateBookingPdfBuffer(data: BookingPdfData, brand: BrandConfig): Buffer {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Navy Banner
  doc.setFillColor(9, 19, 38);
  doc.rect(0, 0, pageWidth, 110, "F");
  doc.setFillColor(197, 147, 38);
  doc.rect(0, 110, pageWidth, 4, "F");

  doc.setTextColor(223, 188, 84);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(brand.brandName, 40, 48);

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`${brand.taglineEn}  |  ${brand.taglineHi}`, 40, 68);
  doc.text(`${brand.address}  •  Call/WhatsApp: ${brand.phone}  •  ${brand.email}`, 40, 86);

  // Document Type Badge
  doc.setTextColor(223, 188, 84);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(data.docType, pageWidth - 40, 48, { align: "right" });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.text(`Doc #: ${data.docNumber}`, pageWidth - 40, 68, { align: "right" });
  doc.text(`Ref #: ${data.referenceId}`, pageWidth - 40, 84, { align: "right" });

  // Customer & Trip Info
  let y = 145;
  doc.setTextColor(9, 19, 38);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Customer Details", 40, y);
  doc.text("Trip Summary", pageWidth / 2 + 10, y);

  y += 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(45, 55, 72);
  doc.text(`Name: ${data.customerName}`, 40, y);
  doc.text(`Service: ${data.serviceType}`, pageWidth / 2 + 10, y);
  y += 15;
  doc.text(`Phone: ${data.customerPhone}`, 40, y);
  doc.text(`Status: ${data.status}`, pageWidth / 2 + 10, y);
  y += 15;
  if (data.customerEmail) {
    doc.text(`Email: ${data.customerEmail}`, 40, y);
  }
  doc.text(`Passengers: ${data.passengers}`, pageWidth / 2 + 10, y);
  y += 15;
  doc.text(`Date Issued: ${data.createdAt}`, 40, y);
  if (data.pickupDate) {
    doc.text(`Travel Date: ${data.pickupDate}${data.returnDate ? ` to ${data.returnDate}` : ""}`, pageWidth / 2 + 10, y);
  }

  if (data.pickupLocation || data.dropLocation) {
    y += 15;
    doc.text(
      `Route: ${data.pickupLocation || "—"} -> ${data.dropLocation || "—"}`,
      pageWidth / 2 + 10,
      y,
      { maxWidth: pageWidth / 2 - 50 }
    );
  }

  if (data.gstEnabled && brand.gstNumber) {
    y += 18;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(9, 19, 38);
    doc.text(`GSTIN: ${brand.gstNumber}`, 40, y);
  }

  // Fare Breakdown Table
  const rows: Array<[string, string]> = [];
  const hasQuote = data.totalAmount !== null && data.totalAmount !== undefined && Number(data.totalAmount) > 0;

  if (hasQuote) {
    rows.push(["Service / Trip Amount", `INR ${Number(data.subtotalAmount ?? data.totalAmount).toFixed(2)}`]);
    if (data.discountAmount && Number(data.discountAmount) > 0) {
      rows.push(["Discount Applied", `- INR ${Number(data.discountAmount).toFixed(2)}`]);
    }
    if (data.gstEnabled && data.gstAmount && Number(data.gstAmount) > 0) {
      rows.push([`GST (${Number(data.gstRate ?? 0)}%)`, `INR ${Number(data.gstAmount).toFixed(2)}`]);
    }
    rows.push(["Total Amount", `INR ${Number(data.totalAmount).toFixed(2)}`]);
    rows.push(["Amount Paid", `INR ${Number(data.paidAmount).toFixed(2)}`]);
    rows.push([
      "Balance Due",
      `INR ${Math.max(0, Number(data.totalAmount) - Number(data.paidAmount)).toFixed(2)}`,
    ]);
  } else {
    rows.push(["Pricing Status", "Pending Custom Quote"]);
    rows.push(["Toll, Parking & Permits", "Extra at actuals (receipt-based)"]);
    if (data.paidAmount > 0) {
      rows.push(["Amount Paid", `INR ${Number(data.paidAmount).toFixed(2)}`]);
    }
  }

  autoTable(doc, {
    startY: Math.max(y + 30, 265),
    head: [["Description", "Amount"]],
    body: rows,
    theme: "grid",
    headStyles: { fillColor: [19, 36, 68], textColor: [223, 188, 84], fontStyle: "bold" },
    styles: { fontSize: 10, cellPadding: 8, textColor: [15, 23, 42] },
    columnStyles: { 1: { halign: "right" } },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 450;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(80, 90, 105);
  doc.text("Notes:", 40, finalY + 30);
  doc.text(
    data.notes ||
      "• Toll tax, parking charges, and interstate entry permits are billed separately at actuals unless explicitly stated.\n• This is a computer-generated document from Razzpurohit Tours & Travels.",
    40,
    finalY + 46,
    { maxWidth: pageWidth - 80 }
  );

  doc.setTextColor(9, 19, 38);
  doc.setFont("helvetica", "bold");
  doc.text("Thank you for travelling with us!", pageWidth / 2, 790, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.text(`${brand.brandName} • Jaipur, Rajasthan • 24×7 Support: ${brand.phone}`, pageWidth / 2, 806, {
    align: "center",
  });

  return Buffer.from(doc.output("arraybuffer"));
}
