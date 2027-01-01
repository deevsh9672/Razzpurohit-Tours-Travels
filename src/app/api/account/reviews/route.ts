import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { reviewSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = reviewSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid review" }, { status: 400 });
  }

  const booking = await prisma.booking.findUnique({ where: { id: parsed.data.bookingId } });
  if (!booking || booking.userId !== session.id) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }
  if (booking.status !== "COMPLETED") {
    return NextResponse.json({ error: "Reviews can only be submitted after trip completion." }, { status: 400 });
  }

  const review = await prisma.review.upsert({
    where: { bookingId_userId: { bookingId: booking.id, userId: session.id } },
    update: { rating: parsed.data.rating, comment: parsed.data.comment, isApproved: false },
    create: {
      bookingId: booking.id,
      userId: session.id,
      packageId: booking.packageId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      isApproved: false,
    },
  });

  return NextResponse.json({ review, message: "Submitted for admin approval." }, { status: 201 });
}
