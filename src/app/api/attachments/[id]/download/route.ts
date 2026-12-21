import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { attachments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { UPLOAD_DIR } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return new Response("Требуется вход в аккаунт.", { status: 401 });
  }

  const { id } = await params;
  const rows = await db
    .select()
    .from(attachments)
    .where(and(eq(attachments.id, id), eq(attachments.userId, user.id)))
    .limit(1);
  if (rows.length === 0) {
    return new Response("Файл не найден.", { status: 404 });
  }
  const att = rows[0];

  // Защита от выхода за пределы каталога uploads
  const storagePath = path.resolve(att.storagePath);
  const uploadDir = path.resolve(UPLOAD_DIR);
  if (storagePath !== uploadDir && !storagePath.startsWith(uploadDir + path.sep)) {
    return new Response("Недопустимый путь к файлу.", { status: 400 });
  }

  let data: Buffer;
  try {
    data = await readFile(storagePath);
    await stat(storagePath);
  } catch {
    return new Response("Файл не найден на диске.", { status: 404 });
  }

  const headers = new Headers();
  headers.set("Content-Type", att.contentType || "application/octet-stream");
  headers.set("Content-Length", String(data.length));
  headers.set("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(att.fileName)}`);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", "private, no-store");

  return new Response(new Uint8Array(data), { headers });
}
