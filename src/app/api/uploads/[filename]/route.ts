import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;
  // Strictly sanitize filename to prevent directory traversal
  const safeName = path.basename(filename);
  if (!/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/.test(safeName)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const uploadRoot = path.resolve(process.cwd(), process.env.UPLOAD_DIR || "uploads");
    const filePath = path.join(uploadRoot, safeName);
    const data = await fs.readFile(filePath);
    const ext = path.extname(safeName).toLowerCase();
    const contentType = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
