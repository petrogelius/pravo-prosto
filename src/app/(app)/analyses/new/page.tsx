import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Header } from "@/components/header";
import { AnalysisForm } from "@/components/analysis-form";

export const metadata: Metadata = {
  title: "Новый анализ",
};

export const dynamic = "force-dynamic";

export default async function NewAnalysisPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={user} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold-600">Новое дело</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-navy-950 sm:text-4xl">
          Опишите ситуацию — получите разбор
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
          Пишите простыми словами, как рассказываете другу: что произошло, кто участвует, какие документы есть.
          Чем подробнее описание, тем точнее анализ. Тема определится автоматически. Можно сразу прикрепить
          документы (постановление, договор, фото) — они сохранятся в деле.
        </p>
        <div className="mt-8 rounded-3xl border border-navy-900/10 bg-paper p-6 shadow-sm sm:p-8">
          <AnalysisForm mode="create" />
        </div>
      </main>
    </div>
  );
}
