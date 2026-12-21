// Клиент-безопасные константы и хелперы для работы с файлами (без node:* модулей).

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 МБ на файл
export const MAX_FILES_PER_ANALYSIS = 8;

export const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".heic",
  ".txt",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".zip",
]);

export const ALLOWED_EXTENSIONS_HINT = "pdf, jpg, png, webp, gif, heic, txt, doc, docx, xls, xlsx, zip";

export function getExtension(fileName: string): string {
  const match = /\.[a-z0-9]+$/i.exec(fileName);
  return match ? match[0].toLowerCase() : "";
}

export function isAllowedFile(fileName: string): boolean {
  return ALLOWED_EXTENSIONS.has(getExtension(fileName));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}
