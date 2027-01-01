import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "./prisma";
import type { UserRole } from "./domain-types";

export const SESSION_COOKIE_NAME = "rpt_session";
export const CSRF_COOKIE_NAME = "rpt_csrf";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7;

function getSessionSecret(): Uint8Array {
  const raw = process.env.SESSION_SECRET;
  if (!raw || raw.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET must be set and at least 16 characters in production.");
    }
    return new TextEncoder().encode("dev-only-insecure-secret-change-in-env-razzpurohit-2026");
  }
  return new TextEncoder().encode(raw);
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateOtp(): string {
  return String(crypto.randomInt(100000, 999999));
}

export interface SessionUser {
  id: string;
  role: UserRole;
  name: string;
  email: string | null;
  phone: string | null;
  sessionId: string;
  csrfToken: string;
}

export async function createSession(
  userId: string,
  role: UserRole | string,
  reqMeta?: { userAgent?: string | null; ipAddress?: string | null }
): Promise<{ token: string; csrfToken: string; expiresAt: Date }> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const csrfToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  const dbSession = await prisma.session.create({
    data: {
      tokenHash,
      csrfToken,
      userId,
      userAgent: reqMeta?.userAgent?.slice(0, 250) ?? null,
      ipAddress: reqMeta?.ipAddress?.slice(0, 60) ?? null,
      expiresAt,
    },
  });

  const jwt = await new SignJWT({
    sid: dbSession.id,
    uid: userId,
    role,
    t: tokenHash,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(getSessionSecret());

  const secureCookie =
    process.env.NODE_ENV === "production" &&
    (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://");

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, jwt, {
    httpOnly: true,
    secure: secureCookie,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  cookieStore.set(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: secureCookie,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return { token: jwt, csrfToken, expiresAt };
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const jwt = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!jwt) return null;

    const { payload } = await jwtVerify(jwt, getSessionSecret());
    const sid = typeof payload.sid === "string" ? payload.sid : null;
    const tokenHash = typeof payload.t === "string" ? payload.t : null;
    if (!sid || !tokenHash) return null;

    const dbSession = await prisma.session.findUnique({
      where: { id: sid },
      include: {
        user: {
          select: { id: true, role: true, name: true, email: true, phone: true, isActive: true },
        },
      },
    });

    if (
      !dbSession ||
      dbSession.revokedAt ||
      dbSession.expiresAt < new Date() ||
      dbSession.tokenHash !== tokenHash ||
      !dbSession.user.isActive
    ) {
      return null;
    }

    return {
      id: dbSession.user.id,
      role: dbSession.user.role as UserRole,
      name: dbSession.user.name,
      email: dbSession.user.email,
      phone: dbSession.user.phone,
      sessionId: dbSession.id,
      csrfToken: dbSession.csrfToken,
    };
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const jwt = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (jwt) {
    try {
      const { payload } = await jwtVerify(jwt, getSessionSecret());
      if (typeof payload.sid === "string") {
        await prisma.session.update({
          where: { id: payload.sid },
          data: { revokedAt: new Date() },
        });
      }
    } catch {
      // Ignore invalid token during logout
    }
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(CSRF_COOKIE_NAME);
}

export async function requireRole(allowed: UserRole[]): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new AuthError("Authentication required", 401);
  }
  if (!allowed.includes(user.role)) {
    throw new AuthError("Forbidden: insufficient permissions", 403);
  }
  return user;
}

export async function verifyCsrf(req: Request, session: SessionUser): Promise<boolean> {
  const headerToken = req.headers.get("x-csrf-token");
  if (!headerToken) return false;
  const a = Buffer.from(headerToken);
  const b = Buffer.from(session.csrfToken);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifySameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}
