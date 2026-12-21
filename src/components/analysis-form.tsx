"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef, useState } from "react";
import { createAnalysis, updateAnalysis } from "@/lib/actions";
import { previewTopic } from "@/lib/analyzer";
import { ALLOWED_EXTENSIONS_HINT, formatBytes, MAX_FILES_PER_ANALYSIS } from "@/lib/storage-shared";
import type { FormState } from "@/lib/types";
import { ArrowLeftIcon, DocIcon, ScalesIcon, TrashIcon } from "@/components/icons";
import { AttachmentDeleteButton } from "@/components/attachment-delete-button";

const EXAMPLES = [
  "Получил штраф ГИБДД с камеры, но я точно не превышал скорость",
  "Меня уволили по сокращению, но зарплату за 2 месяца не выплатили",
  "Арендодатель не возвращает залог после моего выезда из квартиры",
  "Мошенники позвонили «из банка» и сняли деньги с карты",
  "Купил в интернет-магазине обувь, она пришла с браком, продавец отказывается возвращать деньги",
  "Приставы арестовали счёт из-за долга по кредиту, который я уже выплатил",
  "Управляющая компания 3 месяца не включает горячую воду, а плату берёт",
  "Мать умерла месяц назад, не знаю, как вступить в наследство на квартиру",
];

export interface ExistingAttachment {
  id: string;
  fileName: string;
  size: number;
  contentType: string;
}

export function AnalysisForm({
  mode,
  analysisId,
  initialTitle = "",
  initialSituation = "",
  existingAttachments = [],
}: {
  mode: "create" | "edit";
  analysisId?: string;
  initialTitle?: string;
  initialSituation?: string;
  existingAttachments?: ExistingAttachment[];
}) {
  const action = useMemo(
    () => (mode === "edit" && analysisId ? updateAnalysis.bind(null, analysisId) : createAnalysis),
    [mode, analysisId],
  );
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, { error: null });
  const [title, setTitle] = useState(initialTitle);
  const [situation, setSituation] = useState(initialSituation);
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const topic = useMemo(() => previewTopic(title, situation), [title, situation]);
  const totalFiles = existingAttachments.length + files.length;

  function onFilesSelected(list: FileList | null) {
    if (!list) return;
    const next = [...files, ...Array.from(list)];
    const dt = new DataTransfer();
    next.slice(0, MAX_FILES_PER_ANALYSIS).forEach((f) => dt.items.add(f));
    setFiles(Array.from(dt.files));
    if (fileInputRef.current) fileInputRef.current.files = dt.files;
  }

  function removeSelectedFile(index: number) {
    const next = files.filter((_, i) => i !== index);
    const dt = new DataTransfer();
    next.forEach((f) => dt.items.add(f));
    setFiles(next);
    if (fileInputRef.current) fileInputRef.current.files = dt.files;
  }

  return (
    <form action={formAction} className="space-y-6">
      <div>
        <label htmlFor="title" className="mb-1.5 block text-sm font-semibold text-navy-900">
          Название дела
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          minLength={3}
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Например: «Штраф с камеры, с которым я не согласен»"
          className="w-full rounded-xl border border-navy-900/15 bg-white px-4 py-3 text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-400/40"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="situation" className="block text-sm font-semibold text-navy-900">
            Опишите вашу ситуацию своими словами
          </label>
          <span className="text-xs tabular-nums text-slate-400">{situation.length}/8000</span>
        </div>
        <textarea
          id="situation"
          name="situation"
          required
          minLength={20}
          maxLength={8000}
          rows={10}
          value={situation}
          onChange={(e) => setSituation(e.target.value)}
          placeholder="Чем подробнее — тем точнее анализ: кто участвует, что произошло, когда, какие есть документы и переписка."
          className="w-full resize-y rounded-xl border border-navy-900/15 bg-white px-4 py-3 text-sm leading-relaxed text-navy-950 outline-none transition placeholder:text-slate-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-400/40"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setSituation((prev) => (prev ? `${prev}\n\n${ex}` : ex))}
              className="rounded-full border border-navy-900/10 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-gold-400 hover:text-navy-900"
            >
              {ex.length > 60 ? `${ex.slice(0, 60)}…` : ex}
            </button>
          ))}
        </div>
      </div>

      {/* Загрузка файлов */}
      <div>
        <span className="mb-1.5 block text-sm font-semibold text-navy-900">Прикрепить документы</span>
        <label
          htmlFor="files"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-navy-900/15 bg-cream px-4 py-6 text-center transition hover:border-gold-500 hover:bg-gold-300/10"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-900 text-gold-400">
            <DocIcon width={20} height={20} />
          </span>
          <span className="text-sm font-semibold text-navy-900">
            Нажмите, чтобы выбрать файлы — или перетащите сюда
          </span>
          <span className="text-xs text-slate-500">
            До {MAX_FILES_PER_ANALYSIS} файлов, до 10 МБ каждый · {ALLOWED_EXTENSIONS_HINT}
          </span>
        </label>
        <input
          ref={fileInputRef}
          id="files"
          name="files"
          type="file"
          multiple
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,.heic,.txt,.doc,.docx,.xls,.xlsx,.zip"
          onChange={(e) => onFilesSelected(e.target.files)}
        />
        {totalFiles > 0 && (
          <ul className="mt-3 space-y-2">
            {existingAttachments.map((att) => (
              <li
                key={att.id}
                className="flex items-center gap-3 rounded-xl border border-navy-900/10 bg-white px-3.5 py-2.5"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-navy-900/5 text-navy-700">
                  <DocIcon width={16} height={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-navy-950">{att.fileName}</span>
                  <span className="text-xs text-slate-400">{formatBytes(att.size)}</span>
                </span>
                <a
                  href={`/api/attachments/${att.id}/download`}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-navy-700 transition hover:bg-navy-900/5"
                >
                  Скачать
                </a>
                <AttachmentDeleteButton attachmentId={att.id} />
              </li>
            ))}
            {files.map((file, i) => (
              <li
                key={`${file.name}-${i}`}
                className="flex items-center gap-3 rounded-xl border border-gold-400/60 bg-gold-300/10 px-3.5 py-2.5"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gold-400/30 text-navy-900">
                  <DocIcon width={16} height={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-navy-950">{file.name}</span>
                  <span className="text-xs text-slate-500">{formatBytes(file.size)} · будет загружен при сохранении</span>
                </span>
                <button
                  type="button"
                  onClick={() => removeSelectedFile(i)}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  title="Убрать файл"
                >
                  <TrashIcon width={16} height={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {totalFiles >= MAX_FILES_PER_ANALYSIS && (
          <p className="mt-2 text-xs font-medium text-amber-700">
            Достигнут лимит в {MAX_FILES_PER_ANALYSIS} файлов — удалите лишние, чтобы добавить новые.
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-navy-900/10 bg-navy-900/[0.03] px-4 py-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-navy-900 text-gold-400">
          <ScalesIcon width={18} height={18} />
        </span>
        <p className="text-sm text-slate-700">
          {topic ? (
            <>
              Определена тема: <span className="font-semibold text-navy-900">«{topic.label}»</span>. При сохранении
              для неё будет собран разбор: закон, чек-лист, документы, сроки, план действий и риски.
            </>
          ) : (
            <>Начните печатать — тема определится автоматически, и анализ будет собран под неё.</>
          )}
        </p>
      </div>

      {mode === "edit" && (
        <label className="flex items-center gap-3 rounded-2xl border border-navy-900/10 bg-white px-4 py-3 text-sm text-slate-700">
          <input
            type="checkbox"
            name="reanalyze"
            defaultChecked
            className="h-4 w-4 rounded border-navy-900/30 accent-gold-500"
          />
          <span>
            <span className="font-semibold text-navy-900">Пересчитать анализ</span> по новому описанию при сохранении
          </span>
        </label>
      )}

      {state.error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-navy-900/15 bg-white px-5 py-3 text-sm font-semibold text-navy-900 transition hover:bg-navy-900 hover:text-white"
        >
          <ArrowLeftIcon width={16} height={16} />
          Назад к делам
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-gold-500 px-6 py-3 text-sm font-bold text-navy-950 shadow-lg shadow-gold-500/25 transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending
            ? "Сохранение…"
            : mode === "edit"
              ? "Сохранить изменения"
              : "Получить анализ →"}
        </button>
      </div>
    </form>
  );
}
