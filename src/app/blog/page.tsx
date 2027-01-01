import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/layout/PublicShell";
import { getPublicBlogs } from "@/lib/public-data";
import { formatDateIN } from "@/lib/utils";
import { BookOpen } from "lucide-react";

export const metadata: Metadata = {
  title: "Travel Guide & Blog",
  description: "Practical Jaipur, Rajasthan, and Dharmik Yatra travel guides from Razzpurohit Tours & Travels.",
};
export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await getPublicBlogs();
  return (
    <PublicShell>
      <section className="bg-navy-jali py-14 text-white">
        <div className="container-royal">
          <h1 className="font-display text-3xl font-bold sm:text-5xl">Travel Guide & Blog</h1>
          <p className="mt-2 max-w-2xl text-sm text-ivory-warm/85">
            Helpful planning articles for Jaipur Airport transfers, Dharmik Yatras, and Rajasthan road trips.
          </p>
        </div>
      </section>
      <section className="container-royal py-12">
        {posts.length === 0 ? (
          <div className="card-royal mx-auto max-w-xl p-10 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-gold-600" />
            <h2 className="mt-3 font-display text-xl font-bold text-navy-950">Travel Guides Coming Soon</h2>
            <p className="mt-2 text-sm text-navy-600">
              Our editorial guides are published directly from the admin panel once the database is seeded.
            </p>
            <Link href="/packages" className="btn-gold mt-5 text-xs">Explore Tour Packages</Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article key={post.id} className="card-royal flex flex-col overflow-hidden">
                {post.coverImage && (
                  <img src={post.coverImage} alt={post.titleEn} className="h-48 w-full object-cover" />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-700">
                    {formatDateIN(post.publishedAt)}
                  </p>
                  <h2 className="mt-1.5 font-display text-xl font-bold text-navy-950">{post.titleEn}</h2>
                  <p className="mt-2 text-sm text-navy-600 line-clamp-3">{post.excerptEn}</p>
                  <Link href={`/blog/${post.slug}`} className="mt-auto pt-4 text-xs font-bold text-navy-900 underline hover:text-gold-700">
                    Read Full Guide →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PublicShell>
  );
}
