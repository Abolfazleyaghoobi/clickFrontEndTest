"use client";

import { useState } from "react";
import { LuTriangleAlert } from "react-icons/lu";
import { resetMentorPassword } from "../_services/admins.service";
import type { Mentor } from "../_types/admin.types";
import { mentorName } from "../_utils/admins";
import FormError from "./FormError";
import Modal from "./Modal";

interface Props {
  admin: Mentor;
  onClose: () => void;
  onDone: (admin: Mentor, password: string) => void;
}

export default function ResetPasswordModal({ admin, onClose, onDone }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setBusy(true);
    setError(null);

    try {
      const password = await resetMentorPassword(admin.id);
      onDone(admin, password);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تغییر کد ناموفق بود.");
      setBusy(false);
    }
  }

  return (
    <Modal title="تغییر کد ورود" onClose={onClose} busy={busy}>
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400"
          >
            <LuTriangleAlert className="size-5" />
          </span>
          <p className="text-sm leading-7 text-muted">
            برای «{mentorName(admin)}» یک کد ورود جدید ساخته می‌شود و کد قبلی از
            کار می‌افتد. کد جدید را خود سیستم تعیین می‌کند.
          </p>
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
            className="inline-flex h-12 touch-manipulation items-center justify-center rounded-xl bg-blue text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "در حال ساخت..." : "ساخت کد جدید"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
