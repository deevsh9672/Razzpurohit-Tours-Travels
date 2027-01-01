import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { getPublicGallery } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Photo Gallery",
  description: "Visual highlights from Jaipur, Rajasthan heritage destinations, Dharmik Yatra routes, and our clean AC fleet.",
};
export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const items = await getPublicGallery();
  return (
    <PublicShell>
      <section className="bg-navy-jali py-14 text-white">
        <div className="container-royal">
          <h1 className="font-display text-3xl font-bold sm:text-5xl">Gallery</h1>
          <p className="mt-2 max-w-2xl text-sm text-ivory-warm/85">
            Destinations across Rajasthan & India alongside our clean chauffeur-driven fleet.
          </p>
        </div>
      </section>
      <section className="container-royal py-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <figure key={item.id} className="card-royal overflow-hidden group">
              <div className="h-60 overflow-hidden bg-navy-900">
                <img
                  src={item.imageUrl}
                  alt={item.titleEn}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <figcaption className="p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gold-700">
                  {item.category}
                </span>
                <h2 className="mt-1 font-display text-lg font-bold text-navy-950">{item.titleEn}</h2>
                {item.caption && <p className="mt-0.5 text-xs text-navy-600">{item.caption}</p>}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
