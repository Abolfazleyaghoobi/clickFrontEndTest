"use client";

import { useState } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import FormError from "./FormError";
import Modal from "./Modal";

interface Props {
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
  onDone: (text: string) => void;
  successText: string;
}

export default function ConfirmDeleteModal({
  title,
  description,
  onConfirm,
  onClose,
  onDone,
  successText,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setBusy(true);
    setError(null);

    try {
      await onConfirm();
      onDone(successText);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "حذف ناموفق بود.");
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose} busy={busy}>
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400"
          >
            <LuTriangleAlert className="size-5" />
          </span>
          <p className="text-sm leading-7 text-muted">{description}</p>
        </div>

        <FormError text={error} />

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="inline-flex h-12 touch-manipulation items-center justify-center rounded-xl border border-border text-sm font-semibold text-foreground transition hover:bg-black/5 disabled:opacity-50 dark:hover:bg-white/10"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={busy}
            className="inline-flex h-12 touch-manipulation items-center justify-center rounded-xl bg-rose-600 text-sm font-bold text-white transition hover:bg-rose-500 disabled:opacity-50"
          >
            {busy ? "در حال حذف..." : "حذف"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
