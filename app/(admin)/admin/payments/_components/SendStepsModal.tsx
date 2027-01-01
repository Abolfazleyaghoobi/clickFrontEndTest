"use client";

import { useState } from "react";
import { sendStepsToUser } from "../_services/payments.service";
import Modal from "./Modal";

interface Props {
  initialUserId?: string;
  onClose: () => void;
  onDone: (text: string) => void;
}

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-transparent px-3 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue";

export default function SendStepsModal({ initialUserId = "", onClose, onDone }: Props) {
  const [userId, setUserId] = useState(initialUserId);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();

    const count = Number(amount);
    if (!userId.trim()) return setError("شناسهٔ کاربر را وارد کنید.");
    if (!Number.isInteger(count) || count <= 0) {
      return setError("تعداد استپ باید یک عدد صحیح و بزرگ‌تر از صفر باشد.");
    }

    setBusy(true);
    setError(null);

    try {
      await sendStepsToUser({ userId, amount: count, message });
      onDone(`${count} استپ برای کاربر ${userId.trim()} ارسال شد.`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ارسال استپ ناموفق بود.");
      setBusy(false);
    }
  }

  return (
    <Modal title="ارسال استپ به کاربر" onClose={onClose} busy={busy}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-muted">شناسهٔ کاربر</span>
          <input
            dir="ltr"
            inputMode="numeric"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="مثلاً 116"
            className={`${inputClass} text-right tabular-nums`}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-muted">تعداد استپ</span>
          <input
            dir="ltr"
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
            placeholder="مثلاً 12"
            className={`${inputClass} text-right tabular-nums`}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-muted">پیام (اختیاری)</span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            maxLength={500}
            className="w-full resize-none rounded-xl border border-border bg-transparent p-3 text-sm leading-7 text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 text-xs leading-6 text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-12 w-full touch-manipulation items-center justify-center rounded-xl bg-blue text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "در حال ارسال..." : "ارسال استپ"}
        </button>
      </form>
    </Modal>
  );
}
