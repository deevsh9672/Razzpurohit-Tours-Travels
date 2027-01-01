import nodemailer from "nodemailer";
import { prisma } from "./prisma";
import { NotificationChannel } from "./domain-types";
import { logServerError } from "./audit";

export interface NotificationResult {
  sent: boolean;
  skipped?: boolean;
  reason?: string;
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
  text?: string;
  template: string;
}): Promise<NotificationResult> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE !== "false";
  const from = process.env.SMTP_FROM || "Razzpurohit Tours & Travels <bookings@razzpurohittours.com>";

  if (!host || !user || !pass) {
    await recordNotification(NotificationChannel.EMAIL, params.to, params.template, "SKIPPED_NO_CONFIG", {
      subject: params.subject,
    });
    return { sent: false, skipped: true, reason: "SMTP credentials not configured" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });
    await transporter.sendMail({
      from,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
    });
    await recordNotification(NotificationChannel.EMAIL, params.to, params.template, "SENT", {
      subject: params.subject,
    });
    return { sent: true };
  } catch (err) {
    logServerError("email.send", err);
    await recordNotification(
      NotificationChannel.EMAIL,
      params.to,
      params.template,
      "FAILED",
      { subject: params.subject },
      err instanceof Error ? err.message : String(err)
    );
    return { sent: false, reason: "Email delivery failed" };
  }
}

export async function sendWhatsAppMessage(params: {
  to: string;
  body: string;
  template: string;
}): Promise<NotificationResult> {
  const token = process.env.WHATSAPP_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const version = process.env.WHATSAPP_API_VERSION || "v21.0";

  const digits = params.to.replace(/\D/g, "");
  const recipient = digits.length === 10 ? `91${digits}` : digits;

  if (!token || !phoneNumberId) {
    await recordNotification(
      NotificationChannel.WHATSAPP,
      recipient,
      params.template,
      "SKIPPED_NO_CONFIG",
      { bodyPreview: params.body.slice(0, 140) }
    );
    return { sent: false, skipped: true, reason: "WhatsApp Cloud API not configured" };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: recipient,
        type: "text",
        text: { body: params.body },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      await recordNotification(
        NotificationChannel.WHATSAPP,
        recipient,
        params.template,
        "FAILED",
        { status: res.status },
        errText.slice(0, 500)
      );
      return { sent: false, reason: `WhatsApp API HTTP ${res.status}` };
    }

    await recordNotification(NotificationChannel.WHATSAPP, recipient, params.template, "SENT", {
      bodyPreview: params.body.slice(0, 140),
    });
    return { sent: true };
  } catch (err) {
    logServerError("whatsapp.send", err);
    await recordNotification(
      NotificationChannel.WHATSAPP,
      recipient,
      params.template,
      "FAILED",
      undefined,
      err instanceof Error ? err.message : String(err)
    );
    return { sent: false, reason: "WhatsApp API request failed" };
  }
}

async function recordNotification(
  channel: NotificationChannel,
  recipient: string,
  template: string,
  status: string,
  payload?: Record<string, unknown>,
  error?: string
) {
  try {
    await prisma.notificationLog.create({
      data: {
        channel,
        recipient: recipient.slice(0, 190),
        template: template.slice(0, 120),
        status,
        error: error?.slice(0, 1000) ?? null,
        payloadJson: payload ? JSON.stringify(payload) : null,
      },
    });
  } catch {
    // Non-blocking audit record
  }
}

export async function dispatchBookingAlert(params: {
  event: "ENQUIRY_CREATED" | "CONFIRMED" | "DRIVER_ASSIGNED" | "PAYMENT_RECEIVED" | "FOLLOW_UP";
  referenceId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  serviceType: string;
  summary: string;
  extraText?: string;
}) {
  const adminPhone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919079053287";
  const subjectMap: Record<typeof params.event, string> = {
    ENQUIRY_CREATED: `New Booking Enquiry ${params.referenceId}`,
    CONFIRMED: `Booking Confirmed: ${params.referenceId}`,
    DRIVER_ASSIGNED: `Chauffeur Details for ${params.referenceId}`,
    PAYMENT_RECEIVED: `Payment Received for ${params.referenceId}`,
    FOLLOW_UP: `Travel Follow-up: ${params.referenceId}`,
  };

  const text = `${subjectMap[params.event]}\nName: ${params.customerName}\nPhone: ${params.customerPhone}\nService: ${params.serviceType}\n${params.summary}${params.extraText ? `\n${params.extraText}` : ""}\n\nRazzpurohit Tours & Travels • 9079053287`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #E6DEC8;border-radius:12px;overflow:hidden;">
      <div style="background:#091326;color:#DFBC54;padding:20px 24px;">
        <h2 style="margin:0;font-size:18px;">Razzpurohit Tours & Travels</h2>
        <p style="margin:4px 0 0;color:#ffffff;font-size:12px;">Your Journey, Our Responsibility</p>
      </div>
      <div style="padding:24px;color:#091326;line-height:1.6;">
        <h3 style="margin-top:0;">${subjectMap[params.event]}</h3>
        <p><strong>Reference ID:</strong> ${params.referenceId}</p>
        <p><strong>Guest:</strong> ${params.customerName}</p>
        <p><strong>Service:</strong> ${params.serviceType}</p>
        <p>${params.summary}</p>
        ${params.extraText ? `<p>${params.extraText}</p>` : ""}
        <hr style="border:none;border-top:1px solid #E6DEC8;margin:20px 0;"/>
        <p style="font-size:12px;color:#4F6FA3;">24×7 Support: Call / WhatsApp <strong>9079053287</strong></p>
      </div>
    </div>
  `;

  await Promise.allSettled([
    sendWhatsAppMessage({ to: params.customerPhone, body: text, template: params.event }),
    ...(params.event === "ENQUIRY_CREATED"
      ? [sendWhatsAppMessage({ to: adminPhone, body: text, template: "ADMIN_NEW_ENQUIRY" })]
      : []),
    ...(params.customerEmail
      ? [sendEmail({ to: params.customerEmail, subject: subjectMap[params.event], html, text, template: params.event })]
      : []),
  ]);
}
