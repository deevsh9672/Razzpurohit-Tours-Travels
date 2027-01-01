import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators";
import { createSession, hashPassword, verifySameOrigin } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateReferralCode } from "@/lib/utils";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const ip = getClientIp(req);
  const rl = checkRateLimit(`register:${ip}`, 8, 60_000);
  if (!rl.allowed) return NextResponse.json({ error: "Too many attempts." }, { status: 429 });

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success || parsed.data.website) {
      return NextResponse.json({ error: parsed.error?.issues[0]?.message || "Invalid input" }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { phone: parsed.data.phone }] },
    });
    if (existing) {
      return NextResponse.json({ error: "An account with this email or mobile already exists." }, { status: 409 });
    }

    let referrerId: string | null = null;
    if (parsed.data.referralCode) {
      const refUser = await prisma.user.findUnique({
        where: { referralCode: parsed.data.referralCode.toUpperCase() },
      });
      if (refUser) referrerId = refUser.id;
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        role: "CUSTOMER",
        name: parsed.data.name,
        email,
        phone: parsed.data.phone,
        passwordHash,
        referralCode: generateReferralCode(parsed.data.name),
        referredById: referrerId,
      },
    });

    if (referrerId) {
      await prisma.referral.create({
        data: { referrerId, refereeId: user.id, status: "REGISTERED" },
      });
    }

    await createSession(user.id, user.role, {
      userAgent: req.headers.get("user-agent"),
      ipAddress: ip,
    });

    return NextResponse.json(
      { user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
