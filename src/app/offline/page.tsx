import Link from "next/link";
import { WifiOff, Phone } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy-950 px-6 text-center text-white">
      <WifiOff className="h-12 w-12 text-gold-400" />
      <h1 className="mt-4 font-display text-3xl font-bold text-gold-200">You Are Offline</h1>
      <p className="mt-2 max-w-md text-sm text-ivory-warm/80">
        Please check your internet connection. For urgent Jaipur cab or tour assistance, call us directly.
      </p>
      <div className="mt-6 flex gap-3">
        <a href="tel:9079053287" className="btn-gold">
          <Phone className="h-4 w-4" /> Call 9079053287
        </a>
        <Link href="/" className="btn-outline-gold">Retry Home</Link>
      </div>
    </div>
  );
}
