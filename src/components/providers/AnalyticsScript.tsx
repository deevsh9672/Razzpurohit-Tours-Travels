"use client";

import { useEffect } from "react";

export function AnalyticsScript() {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  useEffect(() => {
    if (!gaId) return;
    const s1 = document.createElement("script");
    s1.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    s1.async = true;
    document.head.appendChild(s1);

    const win = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    win.dataLayer = win.dataLayer || [];
    win.gtag = function gtag(...args: unknown[]) {
      win.dataLayer?.push(args);
    };
    win.gtag("js", new Date());
    win.gtag("config", gaId);
  }, [gaId]);

  return null;
}
