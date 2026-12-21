"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteAttachment } from "@/lib/actions";
import { TrashIcon } from "@/components/icons";

export function AttachmentDeleteButton({ attachmentId }: { attachmentId: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      type="button"
      disabled={pending}
      title="Удалить файл"
      onClick={() => {
        if (window.confirm("Удалить этот файл?")) {
          startTransition(async () => {
            await deleteAttachment(attachmentId);
            router.refresh();
          });
        }
      }}
      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
    >
      <TrashIcon width={16} height={16} />
    </button>
  );
}
