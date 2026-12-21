import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { analyses, attachments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import type { AnalysisResult, RiskLevel } from "@/lib/analyzer";
import { formatBytes } from "@/lib/storage";
import { Header } from "@/components/header";
import { RiskBadge, TopicBadge } from "@/components/badges";
import { DeleteButton } from "@/components/delete-button";
import { AttachmentDeleteButton } from "@/components/attachment-delete-button";
import {
  AlertIcon,
  ArrowLeftIcon,
  ClockIcon,
  DocIcon,
  ListIcon,
  PencilIcon,
  ScalesIcon,
  StepsIcon,
} from "@/components/icons";

export const dynamic = "force-dynamic";

function formatDateTime(d: Date): string {
  return d.toLocaleString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const RISK_DOT: Record<RiskLevel, string> = {
  high: "bg-red-500",
  medium: "bg-amber-500",
  low: "bg-emerald-500",
};

function Section({
  icon: Icon,
  title,
  children,
  accent = false,
}: {
  icon: typeof ScalesIcon;
  title: string;
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <section
      className={`rounded-3xl border p-6 sm:p-7 ${
        accent ? "border-gold-400/50 bg-gradient-to-br from-paper to-gold-300/10" : "border-navy-900/10 bg-paper"
      } shadow-sm`}
    >
      <h2 className="flex items-center gap-2.5 font-serif text-xl font-bold text-navy-950">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-navy-900 text-gold-400">
          <Icon width={18} height={18} />
        </span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default async function AnalysisDetailPage({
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
  const result = row.result as AnalysisResult;
  const files = await db
    .select()
    .from(attachments)
    .where(eq(attachments.analysisId, row.id))
    .orderBy(attachments.createdAt);

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={user} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-navy-900"
        >
          <ArrowLeftIcon width={16} height={16} />
          Все мои дела
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <TopicBadge label={result.topicLabel} />
          <RiskBadge level={result.riskLevel} />
        </div>
        <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-navy-950 sm:text-4xl">
          {row.title}
        </h1>
        <p className="mt-2 text-xs text-slate-400">
          Создано: {formatDateTime(row.createdAt)} · Обновлено: {formatDateTime(row.updatedAt)}
        </p>

        <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_320px]">
          {/* Основной контент */}
          <div className="space-y-5">
            <Section icon={ScalesIcon} title="Коротко о главном" accent>
              <p className="text-base leading-relaxed text-navy-900">{result.plainSummary}</p>
            </Section>

            <Section icon={ScalesIcon} title="Что говорит закон">
              <ul className="space-y-3">
                {result.lawBasics.map((item, i) => (
                  <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-700">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </Section>

            <Section icon={StepsIcon} title="Пошаговый план действий">
              <ol className="space-y-3">
                {result.nextSteps.map((step, i) => (
                  <li key={i} className="flex gap-3.5">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy-900 text-xs font-bold text-gold-400">
                      {i + 1}
                    </span>
                    <p className="pt-1 text-sm leading-relaxed text-slate-700">{step}</p>
                  </li>
                ))}
              </ol>
            </Section>

            <Section icon={ListIcon} title="Что проверить в вашей ситуации">
              <ul className="space-y-2.5">
                {result.checklist.map((item, i) => (
                  <li key={i} className="flex gap-3 rounded-xl bg-cream px-4 py-3 text-sm text-slate-700">
                    <span className="mt-0.5 font-bold text-gold-600">☐</span>
                    {item}
                  </li>
                ))}
              </ul>
            </Section>

            <div className="grid gap-5 md:grid-cols-2">
              <Section icon={DocIcon} title="Какие документы собрать">
                <ul className="space-y-2.5">
                  {result.documents.map((item, i) => (
                    <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-700">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-navy-700" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Section>
              <Section icon={ClockIcon} title="Важные сроки">
                <ul className="space-y-2.5">
                  {result.deadlines.map((item, i) => (
                    <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-700">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Section>
            </div>

            <Section icon={AlertIcon} title="Риски — на что обратить внимание">
              <ul className="space-y-3">
                {result.risks.map((risk, i) => (
                  <li key={i} className="flex gap-3 rounded-xl bg-cream px-4 py-3 text-sm leading-relaxed text-slate-700">
                    <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${RISK_DOT[risk.level]}`} />
                    {risk.text}
                  </li>
                ))}
              </ul>
            </Section>

            <Section icon={DocIcon} title={files.length > 0 ? `Прикреплённые файлы (${files.length})` : "Прикреплённые файлы"}>
              {files.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Файлы не прикреплены.{" "}
                  <Link href={`/analyses/${row.id}/edit`} className="font-semibold text-gold-600 hover:underline">
                    Добавить документы
                  </Link>{" "}
                  — например, постановление, договор или фото: они помогут точнее определить тему и попадут в ваше
                  дело.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {files.map((file) => (
                    <li
                      key={file.id}
                      className="flex items-center gap-3 rounded-xl border border-navy-900/10 bg-cream px-4 py-3"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-navy-900 text-gold-400">
                        <DocIcon width={18} height={18} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-navy-950">{file.fileName}</span>
                        <span className="text-xs text-slate-400">
                          {formatBytes(file.size)} · {file.contentType || "файл"}
                        </span>
                      </span>
                      <a
                        href={`/api/attachments/${file.id}/download`}
                        className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-navy-700"
                      >
                        Скачать
                      </a>
                      <AttachmentDeleteButton attachmentId={file.id} />
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6">
              <p className="flex items-start gap-3 text-sm leading-relaxed text-amber-900">
                <AlertIcon width={18} height={18} className="mt-0.5 shrink-0" />
                {result.disclaimer}
              </p>
            </div>
          </div>

          {/* Сайдбар */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-navy-900/10 bg-navy-900 p-6 text-white shadow-lg shadow-navy-900/20">
              <h2 className="font-serif text-lg font-bold">Ваша ситуация</h2>
              <p className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                {row.situation}
              </p>
            </div>
            <div className="rounded-3xl border border-navy-900/10 bg-paper p-6 shadow-sm">
              <h2 className="font-serif text-lg font-bold text-navy-950">Действия с делом</h2>
              <div className="mt-4 space-y-3">
                <Link
                  href={`/analyses/${row.id}/edit`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-700"
                >
                  <PencilIcon width={16} height={16} />
                  Редактировать
                </Link>
                <DeleteButton id={row.id} />
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
