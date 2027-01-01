import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { requireRole, AuthError } from "@/lib/auth";
import { formatDateIN } from "@/lib/utils";

export async function GET() {
  try {
    await requireRole(["OWNER", "STAFF"]);
    const [payments, expenses] = await Promise.all([
      prisma.payment.findMany({ where: { status: "VERIFIED" }, include: { booking: true }, orderBy: { createdAt: "desc" } }),
      prisma.expense.findMany({ orderBy: { expenseDate: "desc" }, include: { vehicle: true } }),
    ]);

    const wb = new ExcelJS.Workbook();
    wb.creator = "Razzpurohit Tours & Travels";

    const revSheet = wb.addWorksheet("Revenue");
    revSheet.columns = [
      { header: "Booking Ref", key: "ref", width: 22 },
      { header: "Customer", key: "customer", width: 24 },
      { header: "Type", key: "type", width: 12 },
      { header: "Amount (INR)", key: "amount", width: 16 },
      { header: "Razorpay ID", key: "rzp", width: 26 },
      { header: "Date", key: "date", width: 16 },
    ];
    payments.forEach((p) => {
      revSheet.addRow({
        ref: p.booking.referenceId,
        customer: p.booking.customerName,
        type: p.type,
        amount: Number(p.amount),
        rzp: p.razorpayPaymentId || "Manual",
        date: formatDateIN(p.createdAt),
      });
    });

    const expSheet = wb.addWorksheet("Expenses");
    expSheet.columns = [
      { header: "Date", key: "date", width: 16 },
      { header: "Category", key: "category", width: 18 },
      { header: "Vehicle", key: "vehicle", width: 18 },
      { header: "Amount (INR)", key: "amount", width: 16 },
      { header: "Description", key: "desc", width: 34 },
    ];
    expenses.forEach((e) => {
      expSheet.addRow({
        date: formatDateIN(e.expenseDate),
        category: e.category,
        vehicle: e.vehicle?.registrationNo || "—",
        amount: Number(e.amount),
        desc: e.description || "",
      });
    });

    const buf = await wb.xlsx.writeBuffer();
    return new NextResponse(new Uint8Array(buf as ArrayBuffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="razzpurohit-revenue-report-${new Date().toISOString().slice(0, 10)}.xlsx"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Report generation failed" }, { status: 500 });
  }
}
