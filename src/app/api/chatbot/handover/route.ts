import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { normalizedPhoneSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const handoverSchema = z.object({
  visitorName: z.string().trim().min(2).max(120),
  visitorPhone: normalizedPhoneSchema,
  question: z.string().trim().max(1000).default("Callback requested"),
  transcript: z.array(z.object({ sender: z.string(), text: z.string() })).optional(),
});

export async function POST(req: Request) {
  const rl = checkRateLimit(`chatbot:${getClientIp(req)}`, 10, 60_000);
  if (!rl.allowed) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  try {
    const body = await req.json();
    const parsed = handoverSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
    }
    await prisma.chatLead.create({
      data: {
        sessionId: `chat-${Date.now()}`,
        visitorName: parsed.data.visitorName,
        visitorPhone: parsed.data.visitorPhone,
        question: parsed.data.question,
        transcriptJson: parsed.data.transcript ? JSON.stringify(parsed.data.transcript) : null,
        status: "NEW",
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to save callback request" }, { status: 500 });
  }
}
