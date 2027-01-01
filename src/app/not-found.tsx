import Link from "next/link";
import { Compass } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";

export default function NotFound() {
  return (
    <PublicShell>
      <section className="container-royal flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <Compass className="h-14 w-14 text-gold-600" />
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.25em] text-gold-700">Error 404</p>
        <h1 className="mt-2 font-display text-4xl font-bold text-navy-950">Route Not Found</h1>
        <p className="mt-2 max-w-md text-sm text-navy-600">
          The page you are looking for may have moved. Let us take you back on the right journey.
        </p>
        <div className="mt-7 flex gap-3">
          <Link href="/" className="btn-gold">Go Home</Link>
          <Link href="/packages" className="btn-navy">Explore Packages</Link>
        </div>
      </section>
    </PublicShell>
  );
}
