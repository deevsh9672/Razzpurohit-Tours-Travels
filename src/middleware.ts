import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const EXEMPT_PREFIXES = ["/api/payments/webhook"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/") && MUTATING_METHODS.has(req.method)) {
    const isExempt = EXEMPT_PREFIXES.some((prefix) => pathname.startsWith(prefix));
    if (!isExempt) {
      const origin = req.headers.get("origin");
      if (origin) {
        const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
        try {
          const originHost = new URL(origin).host;
          if (!host || originHost !== host) {
            return NextResponse.json(
              { error: "Cross-origin state-changing request rejected." },
              { status: 403 }
            );
          }
        } catch {
          return NextResponse.json({ error: "Invalid Origin header." }, { status: 403 });
        }
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
