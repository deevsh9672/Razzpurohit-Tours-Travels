import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { prisma } from "@/lib/prisma";
import { requireRole, AuthError } from "@/lib/auth";
import { formatDateIN } from "@/lib/utils";

export async function GET() {
  try {
    await requireRole(["OWNER", "STAFF"]);
    const [payments, expenses] = await Promise.all([
      prisma.payment.findMany({ where: { status: "VERIFIED" }, include: { booking: true } }),
      prisma.expense.findMany({ orderBy: { expenseDate: "desc" } }),
    ]);

    const totalRev = payments.reduce((s, p) => s + Number(p.amount), 0);
    const totalExp = expenses.reduce((s, e) => s + Number(e.amount), 0);

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    doc.setFillColor(9, 19, 38);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 80, "F");
    doc.setTextColor(223, 188, 84);
    doc.setFontSize(18);
    doc.text("Razzpurohit Tours & Travels — Revenue Report", 40, 46);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(`Generated: ${formatDateIN(new Date())}`, 40, 64);

    autoTable(doc, {
      startY: 105,
      head: [["Metric", "Amount (INR)"]],
      body: [
        ["Verified Revenue", totalRev.toFixed(2)],
        ["Total Expenses", totalExp.toFixed(2)],
        ["Net Balance", (totalRev - totalExp).toFixed(2)],
      ],
      headStyles: { fillColor: [19, 36, 68], textColor: [223, 188, 84] },
    });

    const buf = Buffer.from(doc.output("arraybuffer"));
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="razzpurohit-revenue-report-${new Date().toISOString().slice(0, 10)}.pdf"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "PDF report failed" }, { status: 500 });
  }
}
