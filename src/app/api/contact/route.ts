import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactInquirySchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { dispatchBookingAlert } from "@/lib/notifications";

export async function POST(req: Request) {
  const rl = checkRateLimit(`contact:${getClientIp(req)}`, 10, 60_000);
  if (!rl.allowed) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  try {
    const body = await req.json();
    const parsed = contactInquirySchema.safeParse(body);
    if (!parsed.success || parsed.data.website) {
      return NextResponse.json(
        { error: parsed.error?.issues[0]?.message || "Invalid contact form data" },
        { status: 400 }
      );
    }

    await prisma.chatLead.create({
      data: {
        sessionId: `contact-${Date.now()}`,
        visitorName: parsed.data.name,
        visitorPhone: parsed.data.phone,
        question: `${parsed.data.subject ? `[${parsed.data.subject}] ` : ""}${parsed.data.message}`,
        status: "CONTACT_FORM",
      },
    });

    dispatchBookingAlert({
      event: "ENQUIRY_CREATED",
      referenceId: "CONTACT-MSG",
      customerName: parsed.data.name,
      customerPhone: parsed.data.phone,
      customerEmail: parsed.data.email || null,
      serviceType: "CONTACT",
      summary: parsed.data.message,
    }).catch(() => undefined);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to send message right now" }, { status: 500 });
  }
}
