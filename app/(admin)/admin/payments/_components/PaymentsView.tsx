"use client";

import CardManagement from "./CardManagement";
import { useCallback, useMemo, useState } from "react";
import { LuGift, LuRefreshCw } from "react-icons/lu";
import { usePayments } from "../_hooks/usePayments";
import type {
  AdminTransaction,
  StatusFilter,
  TypeFilter,
} from "../_types/payment.types";
import { getStatus, getStepType, matchesSearch } from "../_utils/payments";
import PaymentCard from "./PaymentCard";
import PaymentFilters from "./PaymentFilters";
import PaymentStats from "./PaymentStats";
import ReceiptLightbox from "./ReceiptLightbox";
import ReviewModal from "./ReviewModal";
import SendStepsModal from "./SendStepsModal";
import Toast from "./Toast";

export default function PaymentsView() {
  const { transactions, isLoading, error, reload, patchTransaction } =
    usePayments();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [type, setType] = useState<TypeFilter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [reviewing, setReviewing] = useState<AdminTransaction | null>(null);
  const [sendTo, setSendTo] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const closeToast = useCallback(() => setToast(null), []);
  const closeReview = useCallback(() => setReviewing(null), []);
  const closeSend = useCallback(() => setSendTo(null), []);
  const closePreview = useCallback(() => setPreview(null), []);

  const counts = useMemo(() => {
    const totals: Record<StatusFilter, number> = {
      all: transactions.length,
      pending: 0,
      approved: 0,
      rejected: 0,
    };

    for (const t of transactions) {
      totals[getStatus(t.status_transactin)] += 1;
    }

    return totals;
  }, [transactions]);

  const visible = useMemo(
    () =>
      transactions.filter(
        (t) =>
          (status === "all" || getStatus(t.status_transactin) === status) &&
          (type === "all" || getStepType(t.type) === type) &&
          matchesSearch(t, search),
      ),
    [transactions, status, type, search],
  );

  return (
    <div className="space-y-5">
      <header className="space-y-3 sm:flex sm:items-center sm:justify-between sm:gap-3 sm:space-y-0">
        <div className="min-w-0">
          <h1 className="text-xl font-black text-foreground sm:text-2xl">
            پرداخت‌ها
          </h1>
          <p className="mt-1 text-xs leading-6 text-muted sm:text-sm">
            بررسی تراکنش‌های خرید استپ و ارسال استپ به کاربران
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center">
          <button
            type="button"
            onClick={reload}
            disabled={isLoading}
            className="inline-flex h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-black/5 active:bg-black/10 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue dark:hover:bg-white/10 dark:active:bg-white/15 sm:h-11 sm:w-auto sm:text-xs"
          >
            <LuRefreshCw
              className={isLoading ? "animate-spin" : ""}
              aria-hidden
            />
            بروزرسانی
          </button>

          <button
            type="button"
            onClick={() => setSendTo("")}
            className="inline-flex h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-blue px-4 text-sm font-bold text-white transition hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue/50 sm:h-11 sm:w-auto sm:text-xs"
          >
            <LuGift aria-hidden />
            ارسال استپ
          </button>
        </div>
      </header>

      <CardManagement />

      {!isLoading && !error && <PaymentStats transactions={transactions} />}

      <PaymentFilters
        search={search}
        status={status}
        type={type}
        counts={counts}
        onSearch={(v) => {
          setSearch(v);
          setExpandedId(null);
        }}
        onStatus={(v) => {
          setStatus(v);
          setExpandedId(null);
        }}
        onType={(v) => {
          setType(v);
          setExpandedId(null);
        }}
      />

      {isLoading ? (
        <div
          role="status"
          aria-label="در حال دریافت تراکنش‌ها"
          className="space-y-2.5"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-[76px] animate-pulse rounded-2xl border border-border bg-black/[0.04] dark:bg-white/[0.04]"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-6 text-center"
        >
          <p className="text-sm leading-7 text-rose-600 dark:text-rose-400">
            {error}
          </p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-bold text-blue transition hover:bg-blue/10"
          >
            تلاش دوباره
          </button>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-border bg-black/[0.02] px-4 py-12 text-center dark:bg-white/[0.03]">
          <p className="text-sm font-semibold text-foreground">
            {transactions.length === 0
              ? "هنوز تراکنشی ثبت نشده است."
              : "تراکنشی با این فیلترها پیدا نشد."}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visible.map((t) => (
            <PaymentCard
              key={t.id}
              transaction={t}
              expanded={expandedId === t.id}
              onToggle={() =>
                setExpandedId((cur) => (cur === t.id ? null : t.id))
              }
              onReview={setReviewing}
              onSendSteps={setSendTo}
              onPreview={setPreview}
            />
          ))}
        </div>
      )}

      {reviewing && (
        <ReviewModal
          transaction={reviewing}
          onClose={closeReview}
          onPreview={setPreview}
          onDone={(id, patch, text) => {
            patchTransaction(id, patch);
            setToast(text);
          }}
        />
      )}

      {sendTo !== null && (
        <SendStepsModal
          initialUserId={sendTo}
          onClose={closeSend}
          onDone={setToast}
        />
      )}

      {preview && <ReceiptLightbox url={preview} onClose={closePreview} />}

      {toast && <Toast text={toast} onClose={closeToast} />}
    </div>
  );
}
