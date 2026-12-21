"use client";

import { useTransition } from "react";
import { deleteAnalysis } from "@/lib/actions";
import { TrashIcon } from "@/components/icons";

export function DeleteButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (window.confirm("Удалить это дело и его анализ безвозвратно?")) {
          startTransition(async () => {
            await deleteAnalysis(id);
          });
        }
      }}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <TrashIcon width={16} height={16} />
      {pending ? "Удаление…" : "Удалить дело"}
    </button>
  );
}
