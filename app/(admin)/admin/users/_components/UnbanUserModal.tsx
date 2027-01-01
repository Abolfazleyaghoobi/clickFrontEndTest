"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { unbanUser } from "../_services/users.service";
import type { User } from "../_types/user.types";
import { displayName } from "../_utils/users";
import ModalShell from "./ModalShell";

type Props = {
  user: User;
  onClose: () => void;
  onDone: (userId: string) => void;
};

export default function UnbanUserModal({ user, onClose, onDone }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setBusy(true);
    setError(null);

    try {
      await unbanUser(user.id);
      onDone(user.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "رفع مسدودیت ناموفق بود.");
      setBusy(false);
    }
  }

  return (
    <ModalShell title="رفع مسدودیت" onClose={onClose} busy={busy}>
      <div className="space-y-4">
        <p className="text-sm leading-7 text-white/60">
          مسدودیت کاربر «{displayName(user)}» برداشته می‌شود و او دوباره می‌تواند
          وارد حساب خود شود.
        </p>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-400/25 bg-red-500/[0.06] p-3 text-xs leading-6 text-red-300"
          >
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="h-12 touch-manipulation rounded-xl border border-white/[0.1] text-sm font-semibold text-white/70 transition hover:bg-white/[0.05] disabled:opacity-50"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={busy}
            className="flex h-12 touch-manipulation items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:opacity-60"
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            {busy ? "در حال انجام..." : "رفع مسدودیت"}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
