import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { analyses, attachments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { Header } from "@/components/header";
import { AnalysisForm } from "@/components/analysis-form";

export const metadata: Metadata = {
  title: "Редактирование дела",
};

export const dynamic = "force-dynamic";

export default async function EditAnalysisPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");

  const { id } = await params;
  const rows = await db
    .select()
    .from(analyses)
    .where(and(eq(analyses.id, id), eq(analyses.userId, user.id)))
    .limit(1);
  if (rows.length === 0) notFound();

  const row = rows[0];
  const files = await db
    .select({ id: attachments.id, fileName: attachments.fileName, size: attachments.size, contentType: attachments.contentType })
    .from(attachments)
    .where(eq(attachments.analysisId, row.id))
    .orderBy(attachments.createdAt);

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={user} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold-600">Редактирование</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-navy-950 sm:text-4xl">Изменить дело</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
          Поправьте название или описание — и при сохранении анализ пересчитается под новую формулировку (это можно
          отключить галочкой ниже).
        </p>
        <div className="mt-8 rounded-3xl border border-navy-900/10 bg-paper p-6 shadow-sm sm:p-8">
          <AnalysisForm
            mode="edit"
            analysisId={row.id}
            initialTitle={row.title}
            initialSituation={row.situation}
            existingAttachments={files}
          />
        </div>
      </main>
    </div>
  );
}
