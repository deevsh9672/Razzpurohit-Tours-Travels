import type { MetadataRoute } from "next";
import { getPublicPackages, getPublicBlogs } from "@/lib/public-data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://razzpurohittours.com";
  const staticRoutes = [
    "",
    "/cabs",
    "/vehicles",
    "/packages",
    "/flights",
    "/trains",
    "/buses",
    "/hotels",
    "/custom-trip",
    "/track",
    "/gallery",
    "/blog",
    "/about",
    "/contact",
    "/faq",
    "/privacy-policy",
    "/terms",
    "/cancellation-refund",
  ];

  const [packages, blogs] = await Promise.all([getPublicPackages(), getPublicBlogs()]);

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.8,
    })),
    ...packages.map((p) => ({
      url: `${baseUrl}/packages/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
    ...blogs.map((b) => ({
      url: `${baseUrl}/blog/${b.slug}`,
      lastModified: b.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
  ];
}
