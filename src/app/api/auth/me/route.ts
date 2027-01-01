import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ user: null });
  return NextResponse.json({
    user: {
      id: session.id,
      name: session.name,
      email: session.email,
      phone: session.phone,
      role: session.role,
      csrfToken: session.csrfToken,
    },
  });
}
