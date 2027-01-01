import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const { packageId } = await req.json();
  if (!packageId || typeof packageId !== "string") {
    return NextResponse.json({ error: "Invalid packageId" }, { status: 400 });
  }

  const pkg = await prisma.package.findUnique({ where: { id: packageId } });
  if (!pkg) return NextResponse.json({ error: "Package not found in database yet." }, { status: 404 });

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_packageId: { userId: session.id, packageId } },
  });
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    return NextResponse.json({ saved: false });
  }
  await prisma.wishlistItem.create({ data: { userId: session.id, packageId } });
  return NextResponse.json({ saved: true });
}
