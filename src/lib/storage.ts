import crypto from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  ALLOWED_EXTENSIONS,
  getExtension,
  isAllowedFile,
  MAX_FILE_SIZE,
} from "@/lib/storage-shared";

export * from "@/lib/storage-shared";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");

function sanitizeFileName(name: string): string {
  const cleaned = name
    .replace(/[\u0000-\u001f<>:"/\\|?*]/g, "_")
    .replace(/[^\wа-яА-ЯёЁ.\- ]/gu, "_")
    .trim()
    .slice(0, 120);
  return cleaned || "document";
}

export interface SavedUpload {
  storagePath: string;
  fileName: string;
  contentType: string;
  size: number;
}

export async function saveUpload(file: File): Promise<SavedUpload> {
  const ext = getExtension(file.name);
  const storageName = `${crypto.randomUUID()}${ALLOWED_EXTENSIONS.has(ext) ? ext : ""}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  const storagePath = path.join(UPLOAD_DIR, storageName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(storagePath, buffer);
  return {
    storagePath,
    fileName: sanitizeFileName(file.name),
    contentType: file.type || "application/octet-stream",
    size: buffer.length,
  };
}

export async function removeFile(storagePath: string): Promise<void> {
  try {
    await unlink(storagePath);
  } catch {
    // файл уже мог быть удалён — не страшно
  }
}

export function extractFiles(formData: FormData): File[] {
  return formData
    .getAll("files")
    .filter((value): value is File => value instanceof File && value.size > 0 && value.name !== "");
}

export function validateFiles(files: File[]): string | null {
  if (files.length > 8) {
    return "Можно прикрепить не более 8 файлов к одному делу.";
  }
  for (const file of files) {
    if (file.size > MAX_FILE_SIZE) {
      return `Файл «${file.name}» весит больше 10 МБ — уменьшите размер или выберите другой файл.`;
    }
    if (!isAllowedFile(file.name)) {
      return `Тип файла «${file.name}» не поддерживается. Разрешены: pdf, jpg, png, webp, gif, heic, txt, doc, docx, xls, xlsx, zip.`;
    }
  }
  return null;
}
