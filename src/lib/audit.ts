import { prisma } from "./prisma";

export async function logActivity(params: {
  userId?: string | null;
  role?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  try {
    await prisma.activityLog.create({
      data: {
        userId: params.userId ?? null,
        role: params.role ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        detailsJson: params.details ? JSON.stringify(params.details) : null,
        ipAddress: params.ipAddress?.slice(0, 60) ?? null,
      },
    });
  } catch (err) {
    console.error("[activity-log] failed:", err);
  }
}

export function logServerError(context: string, err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  const stack = err instanceof Error ? err.stack : undefined;
  console.error(
    JSON.stringify({
      level: "error",
      time: new Date().toISOString(),
      context,
      message,
      stack: process.env.NODE_ENV === "production" ? undefined : stack,
    })
  );
}
