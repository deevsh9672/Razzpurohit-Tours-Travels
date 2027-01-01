import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators";
import { createSession, verifyPassword, verifySameOrigin } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logActivity } from "@/lib/audit";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const ip = getClientIp(req);
  const rl = checkRateLimit(`login:${ip}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many login attempts. Please wait a minute." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid credentials" }, { status: 400 });
    }

    const id = parsed.data.identifier.trim();
    const digits = id.replace(/\D/g, "").slice(-10);
    const user = await prisma.user.findFirst({
      where: id.includes("@")
        ? { email: id.toLowerCase() }
        : { phone: digits || id },
    });

    if (!user || !user.passwordHash || !user.isActive) {
      return NextResponse.json({ error: "Invalid email/phone or password." }, { status: 401 });
    }

    const ok = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: "Invalid email/phone or password." }, { status: 401 });
    }

    await createSession(user.id, user.role, {
      userAgent: req.headers.get("user-agent"),
      ipAddress: ip,
    });

    await logActivity({
      userId: user.id,
      role: user.role,
      action: "LOGIN",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
    });

    return NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  } catch {
    return NextResponse.json({ error: "Login failed. Ensure database is running." }, { status: 500 });
  }
}
