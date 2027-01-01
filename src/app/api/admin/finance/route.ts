import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, AuthError } from "@/lib/auth";
import { logActivity } from "@/lib/audit";

export async function GET() {
  try {
    await requireRole(["OWNER", "STAFF"]);
    const [payments, expenses] = await Promise.all([
      prisma.payment.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        include: { booking: { select: { referenceId: true, customerName: true } } },
      }),
      prisma.expense.findMany({
        orderBy: { expenseDate: "desc" },
        take: 100,
        include: { vehicle: { select: { registrationNo: true } } },
      }),
    ]);
    return NextResponse.json({
      payments: payments.map((p) => ({ ...p, amount: Number(p.amount), refundAmount: p.refundAmount ? Number(p.refundAmount) : null })),
      expenses: expenses.map((e) => ({ ...e, amount: Number(e.amount) })),
    });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Failed to load finance data" }, { status: 500 });
  }
}

const expenseSchema = z.object({
  category: z.string().trim().min(2).max(80),
  amount: z.coerce.number().positive(),
  expenseDate: z.string(),
  vehicleId: z.string().optional().or(z.literal("")),
  description: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  try {
    const admin = await requireRole(["OWNER", "STAFF"]);
    const parsed = expenseSchema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid expense input" }, { status: 400 });

    const expense = await prisma.expense.create({
      data: {
        category: parsed.data.category,
        amount: parsed.data.amount,
        expenseDate: new Date(parsed.data.expenseDate),
        vehicleId: parsed.data.vehicleId || null,
        description: parsed.data.description || null,
        createdById: admin.id,
      },
    });
    await logActivity({ userId: admin.id, role: admin.role, action: "EXPENSE_ADDED", entityType: "Expense", entityId: expense.id });
    return NextResponse.json({ expense: { ...expense, amount: Number(expense.amount) } }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Failed to add expense" }, { status: 500 });
  }
}
