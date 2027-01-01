"use client";

import { useState } from "react";
import { LuCircleCheck, LuCircleX } from "react-icons/lu";
import { reviewTransaction } from "../_services/payments.service";
import type { AdminTransaction } from "../_types/payment.types";
import {
  formatDate,
  formatNumber,
  formatPrice,
  getStatus,
  getStepType,
  toNumber,
} from "../_utils/payments";
import Modal from "./Modal";
import ReceiptThumbs from "./ReceiptThumbs";
import StatusBadge from "./StatusBadge";

interface Props {
  transaction: AdminTransaction;
  onClose: () => void;
  onDone: (id: string, patch: Partial<AdminTransaction>, text: string) => void;
  onPreview: (url: string) => void;
}

export default function ReviewModal({
  transaction: t,
  onClose,
  onDone,
  onPreview,
}: Props) {
  const [message, setMessage] = useState(t.message_admin ?? "");
  const [busy, setBusy] = useState<"approved" | "rejected" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const userId = t.user?.id;

  async function submit(status: "approved" | "rejected") {
    if (!userId) {
      setError("شناسهٔ کاربر این تراکنش موجود نیست.");
      return;
    }

    setBusy(status);
    setError(null);

    try {
      const data = await reviewTransaction({
        transactionId: t.id,
        userId: String(userId),
        status,
        message,
      });

      onDone(
        t.id,
        {
          status_transactin: data.status_transactin ?? status,
          message_admin: data.message_admin ?? (message.trim() || null),
          updated_at: data.updated_at ?? new Date().toISOString(),
        },
        status === "approved" ? "تراکنش تأیید شد." : "تراکنش رد شد.",
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "انجام عملیات ناموفق بود.");
      setBusy(null);
    }
  }

  return (
    <Modal title={`بررسی تراکنش #${formatNumber(toNumber(t.id))}`} onClose={onClose} busy={!!busy}>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-bold text-foreground">
              {t.user?.username ?? "کاربر نامشخص"}
            </p>
            <p className="mt-0.5 text-xs text-muted">{formatDate(t.created_at)}</p>
          </div>
          <StatusBadge status={getStatus(t.status_transactin)} />
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-black/[0.04] p-2.5 dark:bg-white/[0.04]">
            <p className="text-[11px] text-muted">نوع</p>
            <p className="mt-1 text-xs font-bold text-foreground">
              {getStepType(t.type) === "green" ? "سبز" : "بنفش"}
            </p>
          </div>
          <div className="rounded-xl bg-black/[0.04] p-2.5 dark:bg-white/[0.04]">
            <p className="text-[11px] text-muted">استپ</p>
            <p className="mt-1 text-sm font-black tabular-nums text-foreground">
              {formatNumber(toNumber(t.step_blancs))}
            </p>
          </div>
          <div className="rounded-xl bg-black/[0.04] p-2.5 dark:bg-white/[0.04]">
            <p className="text-[11px] text-muted">مبلغ</p>
            <p className="mt-1 break-words text-[11px] font-bold tabular-nums text-foreground sm:text-xs">
              {formatPrice(t.payment_blance)}
            </p>
          </div>
        </div>

        {t.images.length > 0 ? (
          <div>
            <p className="mb-2 text-xs font-semibold text-muted">تصویر رسید</p>
            <ReceiptThumbs images={t.images} onPreview={onPreview} size="size-24" />
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border p-3 text-center text-xs text-muted">
            برای این تراکنش رسیدی ثبت نشده است.
          </p>
        )}

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-muted">
            پیام به کاربر (اختیاری)
          </span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="مثلاً: رسید نامعتبر بود"
            className="w-full resize-none rounded-xl border border-border bg-transparent p-3 text-sm leading-7 text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-3 text-xs leading-6 text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => submit("rejected")}
            disabled={!!busy}
            className="inline-flex h-12 touch-manipulation items-center justify-center gap-2 rounded-xl border border-rose-500/40 text-sm font-bold text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-400"
          >
            <LuCircleX aria-hidden />
            {busy === "rejected" ? "در حال رد..." : "رد کردن"}
          </button>
          <button
            type="button"
            onClick={() => submit("approved")}
            disabled={!!busy}
            className="inline-flex h-12 touch-manipulation items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:opacity-50"
          >
            <LuCircleCheck aria-hidden />
            {busy === "approved" ? "در حال تأیید..." : "تأیید"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
