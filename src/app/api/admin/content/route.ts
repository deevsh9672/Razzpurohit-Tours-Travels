import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, AuthError } from "@/lib/auth";
import { logActivity } from "@/lib/audit";

export async function GET() {
  try {
    await requireRole(["OWNER", "STAFF"]);
    const [packages, coupons, blogs, gallery, banners, faqs, settings, reviews, followUps, chatLeads] =
      await Promise.all([
        prisma.package.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.galleryItem.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.heroBanner.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.faq.findMany({ orderBy: { sortOrder: "asc" } }),
        prisma.siteSetting.findMany({ orderBy: { group: "asc" } }),
        prisma.review.findMany({
          orderBy: { createdAt: "desc" },
          include: { user: { select: { name: true } }, booking: { select: { referenceId: true } } },
        }),
        prisma.customerFollowUp.findMany({ orderBy: { dueDate: "asc" } }),
        prisma.chatLead.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
      ]);
    return NextResponse.json({
      packages: packages.map((p) => ({ ...p, priceFrom: p.priceFrom ? Number(p.priceFrom) : null })),
      coupons: coupons.map((c) => ({ ...c, discountValue: Number(c.discountValue) })),
      blogs,
      gallery,
      banners,
      faqs,
      settings,
      reviews,
      followUps,
      chatLeads,
    });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Failed to load content" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireRole(["OWNER", "STAFF"]);
    const body = await req.json();
    const { entity } = body || {};

    if (entity === "setting") {
      await requireRole(["OWNER"]);
      const items = Array.isArray(body.settings) ? body.settings : [{ key: body.key, value: body.value }];
      for (const item of items) {
        if (!item?.key) continue;
        await prisma.siteSetting.upsert({
          where: { key: String(item.key) },
          update: { value: String(item.value ?? "") },
          create: { key: String(item.key), value: String(item.value ?? ""), group: String(item.group || "general") },
        });
      }
      await logActivity({ userId: admin.id, role: admin.role, action: "SETTINGS_UPDATED", entityType: "SiteSetting" });
      return NextResponse.json({ ok: true });
    }

    if (entity === "coupon") {
      const c = await prisma.coupon.create({
        data: {
          code: String(body.code).toUpperCase().trim(),
          description: body.description || null,
          discountType: body.discountType === "PERCENT" ? "PERCENT" : "FLAT",
          discountValue: Number(body.discountValue),
          minBookingAmount: body.minBookingAmount ? Number(body.minBookingAmount) : null,
          maxDiscount: body.maxDiscount ? Number(body.maxDiscount) : null,
          usageLimit: body.usageLimit ? Number(body.usageLimit) : null,
          isActive: true,
        },
      });
      await logActivity({ userId: admin.id, role: admin.role, action: "COUPON_CREATED", entityType: "Coupon", entityId: c.id });
      return NextResponse.json({ coupon: c }, { status: 201 });
    }

    if (entity === "faq") {
      const f = await prisma.faq.create({
        data: {
          category: body.category || "general",
          questionEn: String(body.questionEn),
          questionHi: String(body.questionHi || body.questionEn),
          answerEn: String(body.answerEn),
          answerHi: String(body.answerHi || body.answerEn),
          sortOrder: Number(body.sortOrder || 0),
        },
      });
      return NextResponse.json({ faq: f }, { status: 201 });
    }

    if (entity === "followup") {
      const fu = await prisma.customerFollowUp.create({
        data: {
          contactName: String(body.contactName),
          contactPhone: String(body.contactPhone),
          dueDate: new Date(body.dueDate),
          note: String(body.note),
          assignedToId: admin.id,
        },
      });
      return NextResponse.json({ followUp: fu }, { status: 201 });
    }

    if (entity === "followup_done") {
      const fu = await prisma.customerFollowUp.update({
        where: { id: String(body.id) },
        data: { status: "DONE", completedAt: new Date() },
      });
      return NextResponse.json({ followUp: fu });
    }

    if (entity === "review_approve") {
      const r = await prisma.review.update({
        where: { id: String(body.id) },
        data: { isApproved: Boolean(body.isApproved) },
      });
      await logActivity({ userId: admin.id, role: admin.role, action: "REVIEW_MODERATED", entityType: "Review", entityId: r.id });
      return NextResponse.json({ review: r });
    }

    if (entity === "package_price") {
      const p = await prisma.package.update({
        where: { id: String(body.id) },
        data: { priceFrom: body.priceFrom ? Number(body.priceFrom) : null },
      });
      await logActivity({ userId: admin.id, role: admin.role, action: "PACKAGE_PRICE_UPDATED", entityType: "Package", entityId: p.id });
      return NextResponse.json({ package: p });
    }

    if (entity === "blog") {
      const b = await prisma.blogPost.create({
        data: {
          slug: String(body.slug).toLowerCase().replace(/[^a-z0-9-]/g, "-"),
          titleEn: String(body.titleEn),
          titleHi: body.titleHi || null,
          excerptEn: String(body.excerptEn),
          contentEn: String(body.contentEn),
          coverImage: body.coverImage || "/images/hero-jaipur.jpg",
          isPublished: Boolean(body.isPublished ?? true),
          publishedAt: new Date(),
        },
      });
      return NextResponse.json({ blog: b }, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown content entity" }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Operation failed" }, { status: 500 });
  }
}
