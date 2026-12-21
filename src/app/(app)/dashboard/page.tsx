import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { analyses, attachments } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { Header } from "@/components/header";
import { RiskBadge, TopicBadge } from "@/components/badges";
import { AlertIcon, DocIcon, FolderIcon, PlusIcon, ScalesIcon, SearchIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

function formatDate(d: Date): string {
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");

  const { q } = await searchParams;
  const query = (q ?? "").trim().toLowerCase();

  const rows = await db
    .select()
    .from(analyses)
    .where(eq(analyses.userId, user.id))
    .orderBy(desc(analyses.updatedAt));

  const filtered = query
    ? rows.filter((r) =>
        `${r.title} ${r.situation} ${r.topicLabel}`.toLowerCase().includes(query),
      )
    : rows;

  const highRisk = rows.filter((r) => r.riskLevel === "high").length;
  const lastUpdated = rows[0]?.updatedAt;

  const attCounts = await db
    .select({ analysisId: attachments.analysisId, count: sql<number>`count(*)::int` })
    .from(attachments)
    .where(eq(attachments.userId, user.id))
    .groupBy(attachments.analysisId);
  const attachmentCount = new Map(attCounts.map((a) => [a.analysisId, Number(a.count)]));

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={user} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold-600">Личный кабинет</p>
            <h1 className="mt-2 font-serif text-3xl font-bold text-navy-950 sm:text-4xl">
              Здравствуйте, {user.name.split(" ")[0]} — ваши юридические дела
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-600">
              Здесь хранятся все созданные вами разборы. Создавайте новые, редактируйте описания и удаляйте
              ненужные дела.
            </p>
          </div>
          <Link
            href="/analyses/new"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-navy-900 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-navy-900/20 transition hover:bg-navy-700"
          >
            <PlusIcon width={18} height={18} />
            Новый анализ
          </Link>
        </div>

        {/* Статистика */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-navy-900/10 bg-paper p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-navy-900 text-gold-400">
                <FolderIcon width={20} height={20} />
              </span>
              <div>
                <p className="font-serif text-2xl font-bold text-navy-950">{rows.length}</p>
                <p className="text-xs font-medium text-slate-500">всего дел</p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-navy-900/10 bg-paper p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-red-50 text-red-600">
                <AlertIcon width={20} height={20} />
              </span>
              <div>
                <p className="font-serif text-2xl font-bold text-navy-950">{highRisk}</p>
                <p className="text-xs font-medium text-slate-500">с высоким риском</p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-navy-900/10 bg-paper p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gold-400/20 text-gold-600">
                <ScalesIcon width={20} height={20} />
              </span>
              <div>
                <p className="font-serif text-2xl font-bold text-navy-950">
                  {lastUpdated ? formatDate(lastUpdated) : "—"}
                </p>
                <p className="text-xs font-medium text-slate-500">последнее обновление</p>
              </div>
            </div>
          </div>
        </div>

        {/* Поиск */}
        <form action="/dashboard" method="get" className="mt-8">
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <SearchIcon width={18} height={18} />
            </span>
            <input
              type="search"
              name="q"
              defaultValue={q ?? ""}
              placeholder="Поиск по названию, теме или тексту ситуации…"
              className="w-full rounded-2xl border border-navy-900/10 bg-paper py-3.5 pl-11 pr-4 text-sm text-navy-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-400/40"
            />
          </div>
        </form>

        {/* Список дел */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-navy-900/20 bg-paper px-6 py-16 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-navy-900 text-gold-400">
              <ScalesIcon width={28} height={28} />
            </span>
            <h2 className="mt-4 font-serif text-2xl font-bold text-navy-950">
              {query ? "Ничего не найдено" : "Пока ни одного дела"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              {query
                ? `По запросу «${q}» ничего не нашлось. Попробуйте изменить формулировку.`
                : "Опишите первую юридическую ситуацию — и получите понятный разбор за пару секунд."}
            </p>
            <Link
              href="/analyses/new"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gold-500 px-6 py-3 text-sm font-bold text-navy-950 shadow-lg shadow-gold-500/25 transition hover:bg-gold-400"
            >
              <PlusIcon width={18} height={18} />
              {query ? "Создать новое дело" : "Создать первый анализ"}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((row) => (
              <Link
                key={row.id}
                href={`/analyses/${row.id}`}
                className="group flex flex-col rounded-3xl border border-navy-900/10 bg-paper p-6 shadow-sm transition hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-xl hover:shadow-navy-900/10"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <TopicBadge label={row.topicLabel} />
                  <RiskBadge level={row.riskLevel} />
                </div>
                <h2 className="mt-4 font-serif text-xl font-bold leading-snug text-navy-950 group-hover:text-navy-700">
                  {row.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                  {row.result.plainSummary}
                </p>
                <p className="mt-auto flex items-center gap-3 pt-4 text-xs font-medium text-slate-400">
                  <span>Обновлено: {formatDate(row.updatedAt)}</span>
                  {(attachmentCount.get(row.id) ?? 0) > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-navy-900/5 px-2 py-0.5 font-semibold text-navy-700">
                      <DocIcon width={12} height={12} />
                      {attachmentCount.get(row.id)}
                    </span>
                  )}
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-navy-900/10 bg-paper">
        <p className="mx-auto w-full max-w-6xl px-4 py-6 text-center text-xs text-slate-400 sm:px-6">
          ПравоПросто — автоматический разбор, не юридическая консультация. © {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
