"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { banUser } from "../_services/users.service";
import type { User } from "../_types/user.types";
import { displayName } from "../_utils/users";
import ModalShell from "./ModalShell";

type Props = {
  user: User;
  onClose: () => void;
  onDone: (userId: string, message: string) => void;
};

export default function BanUserModal({ user, onClose, onDone }: Props) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();

    const text = message.trim();
    if (!text) return setError("دلیل مسدود کردن را وارد کنید.");

    setBusy(true);
    setError(null);

    try {
      await banUser({ userId: user.id, message: text });
      onDone(user.id, text);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "مسدود کردن ناموفق بود.");
      setBusy(false);
    }
  }

  return (
    <ModalShell title="مسدود کردن کاربر" onClose={onClose} busy={busy}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm leading-7 text-white/60">
          کاربر «{displayName(user)}» مسدود می‌شود و دلیل زیر برای او نمایش داده
          خواهد شد.
        </p>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-white/50">
            دلیل مسدودیت
          </span>
          <textarea
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setError(null);
            }}
            rows={4}
            maxLength={300}
            placeholder="مثلاً: نقض قوانین پلتفرم"
            className="w-full resize-none rounded-xl border border-white/[0.08] bg-black/20 p-3 text-sm leading-7 text-white outline-none placeholder:text-white/25 focus:border-white/20 focus:ring-4 focus:ring-blue-500/[0.06]"
          />
        </label>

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
            type="submit"
            disabled={busy}
            className="flex h-12 touch-manipulation items-center justify-center gap-2 rounded-xl bg-red-500/90 text-sm font-bold text-white transition hover:bg-red-500 disabled:opacity-60"
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            {busy ? "در حال مسدود کردن..." : "مسدود کردن"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
