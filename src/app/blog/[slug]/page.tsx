import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/PublicShell";
import { formatDateIN } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await prisma.blogPost.findUnique({ where: { slug } });
    if (post) return { title: post.metaTitle || post.titleEn, description: post.metaDesc || post.excerptEn };
  } catch {
    // ignore
  }
  return { title: "Travel Guide" };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let post = null;
  try {
    post = await prisma.blogPost.findUnique({ where: { slug } });
  } catch {
    post = null;
  }
  if (!post || !post.isPublished) notFound();

  return (
    <PublicShell>
      <article className="container-royal max-w-3xl py-12">
        <Link href="/blog" className="text-xs font-bold text-gold-700 hover:underline">
          ← Back to Travel Guide
        </Link>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-navy-500">
          {formatDateIN(post.publishedAt)} • {post.authorName}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy-950 sm:text-4xl">
          {post.titleEn}
        </h1>
        {post.coverImage && (
          <img
            src={post.coverImage}
            alt={post.titleEn}
            className="mt-6 h-72 w-full rounded-2xl object-cover shadow-md sm:h-96"
          />
        )}
        <div className="mt-8 space-y-4 text-base leading-relaxed text-navy-800 whitespace-pre-line">
          {post.contentEn}
        </div>
        {post.contentHi && (
          <div className="mt-10 rounded-2xl border border-ivory-border bg-ivory-warm p-6">
            <h2 className="font-display text-xl font-bold text-navy-950">{post.titleHi}</h2>
            <p className="mt-3 text-sm leading-relaxed text-navy-700 whitespace-pre-line">
              {post.contentHi}
            </p>
          </div>
        )}
      </article>
    </PublicShell>
  );
}
