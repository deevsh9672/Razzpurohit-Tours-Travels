import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const travellerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  age: z.coerce.number().int().min(0).max(120).optional(),
  gender: z.string().max(20).optional(),
  relation: z.string().max(40).optional(),
  phone: z.string().max(20).optional(),
});

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = travellerSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid traveller details" }, { status: 400 });

  const item = await prisma.savedTraveller.create({
    data: { userId: session.id, ...parsed.data },
  });
  return NextResponse.json({ traveller: item }, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.savedTraveller.deleteMany({ where: { id, userId: session.id } });
  return NextResponse.json({ ok: true });
}
