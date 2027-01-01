"use client";

import React, { useState } from "react";
import { Heart } from "lucide-react";

export function WishlistButton({ packageId }: { packageId: string }) {
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/account/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId }),
      });
      const data = await res.json();
      if (res.status === 401) {
        setMsg("Sign in to save");
        return;
      }
      if (res.ok) {
        setSaved(Boolean(data.saved));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={loading}
        className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold backdrop-blur transition ${
          saved
            ? "border-rose-400 bg-rose-600 text-white"
            : "border-white/30 bg-navy-900/75 text-white hover:border-gold-400"
        }`}
      >
        <Heart className={`h-4 w-4 ${saved ? "fill-white" : ""}`} />
        {saved ? "Saved" : "Wishlist"}
      </button>
      {msg && <span className="text-[10px] text-gold-200">{msg}</span>}
    </div>
  );
}
