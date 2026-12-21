"use server";

import bcrypt from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { analyses, attachments, users } from "@/db/schema";
import { analyzeSituation } from "@/lib/analyzer";
import { createSession, destroySession, getCurrentUser } from "@/lib/auth";
import { extractFiles, removeFile, saveUpload, validateFiles } from "@/lib/storage";
import type { FormState } from "@/lib/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signup(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (name.length < 2) return { error: "Введите имя — минимум 2 символа." };
  if (!EMAIL_RE.test(email)) return { error: "Введите корректный e-mail." };
  if (password.length < 8) return { error: "Пароль должен быть не короче 8 символов." };

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) return { error: "Аккаунт с таким e-mail уже существует. Войдите в него." };

  const passwordHash = bcrypt.hashSync(password, 10);
  const [created] = await db
    .insert(users)
    .values({ name, email, passwordHash })
    .returning({ id: users.id });
  await createSession(created.id);
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signin(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_RE.test(email) || password.length === 0) {
    return { error: "Введите e-mail и пароль." };
  }

  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (rows.length === 0 || !bcrypt.compareSync(password, rows[0].passwordHash)) {
    return { error: "Неверный e-mail или пароль." };
  }

  await createSession(rows[0].id);
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signout(): Promise<void> {
  await destroySession();
  redirect("/");
}

export async function createAnalysis(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Сессия истекла — войдите заново." };

  const title = String(formData.get("title") ?? "").trim();
  const situation = String(formData.get("situation") ?? "").trim();

  if (title.length < 3 || title.length > 120) {
    return { error: "Название дела — от 3 до 120 символов." };
  }
  if (situation.length < 20) {
    return { error: "Опишите ситуацию подробнее — минимум 20 символов." };
  }
  if (situation.length > 8000) {
    return { error: "Описание слишком длинное — максимум 8000 символов." };
  }

  const files = extractFiles(formData);
  const filesError = validateFiles(files);
  if (filesError) return { error: filesError };

  // Названия файлов помогают точнее определить тему
  const fileNames = files.map((f) => f.name).join(" ");
  const result = analyzeSituation(title, situation + (fileNames ? `\n${fileNames}` : ""));
  const [created] = await db
    .insert(analyses)
    .values({
      userId: user.id,
      title,
      situation,
      topicKey: result.topicKey,
      topicLabel: result.topicLabel,
      riskLevel: result.riskLevel,
      result,
    })
    .returning({ id: analyses.id });

  // Сохраняем файлы на диск и пишем метаданные в БД
  const savedPaths: string[] = [];
  try {
    for (const file of files) {
      const saved = await saveUpload(file);
      savedPaths.push(saved.storagePath);
      await db.insert(attachments).values({
        analysisId: created.id,
        userId: user.id,
        fileName: saved.fileName,
        contentType: saved.contentType,
        size: saved.size,
        storagePath: saved.storagePath,
      });
    }
  } catch {
    for (const p of savedPaths) await removeFile(p);
    await db.delete(analyses).where(eq(analyses.id, created.id));
    return { error: "Не удалось сохранить один из файлов. Попробуйте ещё раз." };
  }

  revalidatePath("/dashboard");
  redirect(`/analyses/${created.id}`);
}

export async function updateAnalysis(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Сессия истекла — войдите заново." };

  const rows = await db
    .select()
    .from(analyses)
    .where(and(eq(analyses.id, id), eq(analyses.userId, user.id)))
    .limit(1);
  if (rows.length === 0) return { error: "Дело не найдено." };
  const existing = rows[0];

  const title = String(formData.get("title") ?? "").trim();
  const situation = String(formData.get("situation") ?? "").trim();
  const reanalyze = formData.get("reanalyze") === "on";

  if (title.length < 3 || title.length > 120) {
    return { error: "Название дела — от 3 до 120 символов." };
  }
  if (situation.length < 20) {
    return { error: "Опишите ситуацию подробнее — минимум 20 символов." };
  }
  if (situation.length > 8000) {
    return { error: "Описание слишком длинное — максимум 8000 символов." };
  }

  const files = extractFiles(formData);
  const existingAttachments = await db
    .select({ id: attachments.id, fileName: attachments.fileName })
    .from(attachments)
    .where(eq(attachments.analysisId, id));
  const filesError = validateFiles(files);
  if (filesError) return { error: filesError };
  if (existingAttachments.length + files.length > 8) {
    return { error: "К одному делу можно прикрепить не более 8 файлов." };
  }

  // Названия уже прикреплённых и новых файлов учитываем при определении темы
  const allFileNames = [...existingAttachments.map((a) => a.fileName), ...files.map((f) => f.name)].join(" ");
  const result = reanalyze
    ? analyzeSituation(title, situation + (allFileNames ? `\n${allFileNames}` : ""))
    : existing.result;

  await db
    .update(analyses)
    .set({
      title,
      situation,
      topicKey: result.topicKey,
      topicLabel: result.topicLabel,
      riskLevel: result.riskLevel,
      result,
      updatedAt: new Date(),
    })
    .where(eq(analyses.id, id));

  const savedPaths: string[] = [];
  try {
    for (const file of files) {
      const saved = await saveUpload(file);
      savedPaths.push(saved.storagePath);
      await db.insert(attachments).values({
        analysisId: id,
        userId: user.id,
        fileName: saved.fileName,
        contentType: saved.contentType,
        size: saved.size,
        storagePath: saved.storagePath,
      });
    }
  } catch {
    for (const p of savedPaths) await removeFile(p);
    return { error: "Не удалось сохранить один из файлов. Попробуйте ещё раз." };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/analyses/${id}`);
  redirect(`/analyses/${id}`);
}

export async function deleteAnalysis(id: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");

  const userAttachments = await db
    .select({ storagePath: attachments.storagePath })
    .from(attachments)
    .where(eq(attachments.analysisId, id));

  await db.delete(analyses).where(and(eq(analyses.id, id), eq(analyses.userId, user.id)));
  for (const att of userAttachments) await removeFile(att.storagePath);

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function deleteAttachment(attachmentId: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");

  const rows = await db
    .select()
    .from(attachments)
    .where(and(eq(attachments.id, attachmentId), eq(attachments.userId, user.id)))
    .limit(1);
  if (rows.length === 0) return;
  const att = rows[0];

  await db.delete(attachments).where(eq(attachments.id, attachmentId));
  await removeFile(att.storagePath);

  revalidatePath("/dashboard");
  revalidatePath(`/analyses/${att.analysisId}`);
  revalidatePath(`/analyses/${att.analysisId}/edit`);
}
