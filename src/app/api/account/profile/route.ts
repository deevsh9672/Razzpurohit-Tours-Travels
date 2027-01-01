import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [user, bookings, travellers, wishlist, referrals] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.id },
      select: { id: true, name: true, email: true, phone: true, role: true, referralCode: true },
    }),
    prisma.booking.findMany({
      where: { userId: session.id },
      orderBy: { createdAt: "desc" },
      include: { package: { select: { titleEn: true } }, reviews: { select: { id: true, rating: true, isApproved: true } } },
    }),
    prisma.savedTraveller.findMany({ where: { userId: session.id }, orderBy: { createdAt: "desc" } }),
    prisma.wishlistItem.findMany({
      where: { userId: session.id },
      include: { package: { select: { id: true, slug: true, titleEn: true, imageUrl: true, durationDays: true, durationNights: true, priceFrom: true } } },
    }),
    prisma.referral.findMany({ where: { referrerId: session.id }, orderBy: { createdAt: "desc" } }),
  ]);

  return NextResponse.json({
    user,
    bookings: bookings.map((b) => ({
      ...b,
      totalAmount: b.totalAmount ? Number(b.totalAmount) : null,
      paidAmount: Number(b.paidAmount),
      advanceAmount: b.advanceAmount ? Number(b.advanceAmount) : null,
    })),
    travellers,
    wishlist: wishlist.map((w) => ({
      ...w,
      package: { ...w.package, priceFrom: w.package.priceFrom ? Number(w.package.priceFrom) : null },
    })),
    referrals,
    razorpayEnabled: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET && process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID),
  });
}

const profilePatchSchema = z.object({
  name: z.string().trim().min(2).max(120),
});

export async function PATCH(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = profilePatchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid name" }, { status: 400 });

  const user = await prisma.user.update({
    where: { id: session.id },
    data: { name: parsed.data.name },
    select: { id: true, name: true, email: true, phone: true },
  });
  return NextResponse.json({ user });
}
