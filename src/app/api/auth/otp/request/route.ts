import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { otpRequestSchema } from "@/lib/validators";
import { generateOtp, hashPassword } from "@/lib/auth";
import { sendEmail } from "@/lib/notifications";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const rl = checkRateLimit(`otp:${getClientIp(req)}`, 5, 60_000);
  if (!rl.allowed) return NextResponse.json({ error: "Too many OTP requests. Wait a minute." }, { status: 429 });

  try {
    const body = await req.json();
    const parsed = otpRequestSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });

    // Do NOT fake OTP delivery if SMTP is missing
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      return NextResponse.json(
        { error: "Email OTP is unavailable because SMTP is not configured. Please use password login." },
        { status: 503 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      // Avoid revealing whether email exists
      return NextResponse.json({ ok: true, message: "If an account exists, an OTP has been sent." });
    }

    const otp = generateOtp();
    const otpCodeHash = await hashPassword(otp);
    const otpExpiresAt = new Date(Date.now() + 10 * 60_000);

    await prisma.user.update({
      where: { id: user.id },
      data: { otpCodeHash, otpExpiresAt },
    });

    await sendEmail({
      to: email,
      template: "LOGIN_OTP",
      subject: "Your Razzpurohit Tours Login OTP",
      text: `Your one-time login code is ${otp}. Valid for 10 minutes.`,
      html: `<p>Your one-time login code is <strong style="font-size:20px;">${otp}</strong>.</p><p>It expires in 10 minutes.</p>`,
    });

    return NextResponse.json({ ok: true, message: "If an account exists, an OTP has been sent." });
  } catch {
    return NextResponse.json({ error: "Unable to send OTP right now." }, { status: 500 });
  }
}
