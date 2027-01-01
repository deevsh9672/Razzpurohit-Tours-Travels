import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { otpVerifySchema } from "@/lib/validators";
import { createSession, verifyPassword } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`otpverify:${ip}`, 10, 60_000);
  if (!rl.allowed) return NextResponse.json({ error: "Too many attempts." }, { status: 429 });

  try {
    const body = await req.json();
    const parsed = otpVerifySchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Enter valid email and 6-digit OTP" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
    if (!user || !user.otpCodeHash || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
      return NextResponse.json({ error: "OTP expired or invalid." }, { status: 401 });
    }

    const ok = await verifyPassword(parsed.data.code, user.otpCodeHash);
    if (!ok) return NextResponse.json({ error: "Incorrect OTP code." }, { status: 401 });

    await prisma.user.update({
      where: { id: user.id },
      data: { otpCodeHash: null, otpExpiresAt: null, emailVerified: true },
    });

    await createSession(user.id, user.role, { userAgent: req.headers.get("user-agent"), ipAddress: ip });
    return NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  } catch {
    return NextResponse.json({ error: "OTP verification failed." }, { status: 500 });
  }
}
