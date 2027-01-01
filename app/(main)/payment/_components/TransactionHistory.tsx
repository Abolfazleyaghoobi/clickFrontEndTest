"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LuCalendarDays,
  LuChevronDown,
  LuCircleCheck,
  LuCircleX,
  LuClock3,
  LuImage,
  LuMessageSquare,
  LuRefreshCw,
  LuX,
} from "react-icons/lu";
import {
  fetchStepTransactions,
  type StepTransaction,
} from "../_services/steps";
import { formatNumber } from "../_utils/steps";

interface TransactionHistoryProps {
  refreshKey?: number;
}

type StatusKey = "approved" | "pending" | "rejected";

interface FetchResult {
  key: string;
  data: StepTransaction[];
  error: string | null;
}

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

// آدرس سرور بک‌اند. در production در .env.local تنظیم کن:
// NEXT_PUBLIC_UPLOAD_ORIGIN=https://api.yourdomain.com
const UPLOAD_ORIGIN = (
  process.env.NEXT_PUBLIC_UPLOAD_ORIGIN ?? "http://localhost:3100"
).replace(/\/+$/, "");

const STATUS_CONFIG: Record<
  StatusKey,
  { label: string; icon: typeof LuClock3; className: string }
> = {
  approved: {
    label: "تأیید شده",
    icon: LuCircleCheck,
    className:
      "border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  pending: {
    label: "در انتظار بررسی",
    icon: LuClock3,
    className:
      "border-amber-600/30 bg-amber-500/10 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400",
  },
  rejected: {
    label: "رد شده",
    icon: LuCircleX,
    className:
      "border-rose-600/25 bg-rose-600/10 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400",
  },
};

const TYPE_CONFIG = {
  green: { label: "استپ سبز", dot: "bg-emerald-500" },
  purple: { label: "استپ بنفش", dot: "bg-violet-500" },
} as const;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "تاریخ نامشخص";
  }

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatPrice(value: number | string): string {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "نامشخص";
  }

  return `${formatNumber(amount)} تومان`;
}

function getStatusKey(value: string): StatusKey | null {
  return value in STATUS_CONFIG ? (value as StatusKey) : null;
}

/**
 * هر چیزی که بک‌اند بدهد (مسیر نسبی، آدرس کامل یا فقط نام فایل)،
 * فقط نام فایل برداشته می‌شود و آدرس نهایی همیشه این است:
 *   {UPLOAD_ORIGIN}/upload/transactions/{fileName}
 */
function resolveTransactionImageUrl(
  imagePath: string | null | undefined,
): string | null {
  if (!imagePath) return null;

  const raw = String(imagePath).trim();
  if (!raw) return null;

  if (raw.startsWith("data:") || raw.startsWith("blob:")) return raw;

  const cleanPath = raw.split(/[?#]/)[0];
  const fileName = cleanPath.split("/").filter(Boolean).pop();

  if (!fileName) return null;

  return `${UPLOAD_ORIGIN}/upload/transactions/${encodeURIComponent(fileName)}`;
}

/* ------------------------------------------------------------------ */
/* Image lightbox                                                      */
/* ------------------------------------------------------------------ */

function ImageLightbox({ url, onClose }: { url: string; onClose: () => void }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="نمایش تصویر رسید"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="بستن"
        style={{
          top: "max(1rem, env(safe-area-inset-top))",
          left: "max(1rem, env(safe-area-inset-left))",
        }}
        className="absolute inline-flex size-11 touch-manipulation items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 active:bg-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <LuX className="size-5" aria-hidden />
      </button>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt="تصویر رسید تراکنش"
        onClick={(event) => event.stopPropagation()}
        className="max-h-[80dvh] max-w-full rounded-2xl object-contain shadow-2xl"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Transaction item                                                    */
/* ------------------------------------------------------------------ */

function TransactionItem({
  transaction,
  expanded,
  onToggle,
  onPreview,
}: {
  transaction: StepTransaction;
  expanded: boolean;
  onToggle: () => void;
  onPreview: (url: string) => void;
}) {
  const statusKey = getStatusKey(transaction.status_transactin);
  const status = statusKey ? STATUS_CONFIG[statusKey] : null;
  const StatusIcon = status?.icon ?? LuClock3;

  const type =
    TYPE_CONFIG[transaction.type as keyof typeof TYPE_CONFIG] ??
    TYPE_CONFIG.purple;

  const detailsId = `transaction-details-${transaction.id}`;
  const hasImages = !!transaction.images && transaction.images.length > 0;
  const hasMessage = !!transaction.message_admin;

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-black/[0.02] shadow-sm transition-colors dark:bg-white/[0.03] dark:shadow-none ${
        expanded ? "border-blue/40" : "border-border hover:border-foreground/20"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={detailsId}
        className="flex min-h-[72px] w-full touch-manipulation items-center gap-3 p-4 text-right transition-colors active:bg-black/[0.04] hover:bg-black/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue dark:active:bg-white/[0.05] dark:hover:bg-white/[0.02]"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              aria-hidden
              className={`size-2.5 shrink-0 rounded-full ${type.dot}`}
            />
            <p className="truncate font-bold text-foreground">{type.label}</p>
          </div>

          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
            <LuCalendarDays className="shrink-0" aria-hidden />
            <time dateTime={transaction.created_at} className="truncate">
              {formatDate(transaction.created_at)}
            </time>
          </div>

          {!expanded && (
            <p className="mt-1.5 text-xs tabular-nums text-muted">
              {formatNumber(Number(transaction.step_blancs) || 0)} استپ ·{" "}
              {formatPrice(transaction.payment_blance)}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center sm:gap-3">
          <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:px-3 sm:py-1.5 sm:text-xs ${
              status?.className ?? "border-border bg-foreground/5 text-muted"
            }`}
          >
            <StatusIcon aria-hidden />
            {status?.label ?? transaction.status_transactin}
          </span>

          <LuChevronDown
            aria-hidden
            className={`size-5 text-muted transition-transform duration-300 motion-reduce:transition-none ${
              expanded ? "rotate-180 text-blue" : ""
            }`}
          />
        </div>
      </button>

      <div
        id={detailsId}
        aria-hidden={!expanded}
        className={`grid transition-all duration-300 ease-out motion-reduce:transition-none ${
          expanded
            ? "visible grid-rows-[1fr] opacity-100"
            : "invisible grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-4 border-t border-border p-4">
            <div className="grid grid-cols-2 gap-3 text-right">
              <div className="rounded-xl bg-black/[0.04] p-3 dark:bg-white/[0.04]">
                <p className="text-xs text-muted">تعداد استپ</p>
                <p className="mt-1 text-lg font-black tabular-nums text-foreground">
                  {formatNumber(Number(transaction.step_blancs) || 0)}
                </p>
              </div>

              <div className="rounded-xl bg-black/[0.04] p-3 dark:bg-white/[0.04]">
                <p className="text-xs text-muted">مبلغ پرداختی</p>
                <p className="mt-1 break-words text-sm font-bold tabular-nums text-foreground sm:text-base">
                  {formatPrice(transaction.payment_blance)}
                </p>
              </div>
            </div>

            {hasMessage && (
              <div className="rounded-xl border border-border bg-black/[0.03] p-3 dark:bg-white/[0.03]">
                <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                  <LuMessageSquare aria-hidden />
                  پیام مدیر
                </div>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-muted">
                  {transaction.message_admin}
                </p>
              </div>
            )}

            {hasImages && (
              <div>
                <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-muted">
                  <LuImage aria-hidden />
                  تصویر رسید
                </p>

                <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
                  {transaction.images!.map((image) => {
                    const imageUrl = resolveTransactionImageUrl(
                      image.image_url,
                    );

                    if (!imageUrl) return null;

                    return (
                      <button
                        key={image.id}
                        type="button"
                        onClick={() => onPreview(imageUrl)}
                        aria-label="مشاهده تصویر رسید در اندازه بزرگ"
                        className="block shrink-0 snap-start touch-manipulation overflow-hidden rounded-xl border border-border transition hover:border-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageUrl}
                          alt="تصویر رسید تراکنش"
                          loading="lazy"
                          decoding="async"
                          className="size-28 object-cover transition-transform duration-300 hover:scale-105 sm:size-32"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {!hasMessage && !hasImages && (
              <p className="py-1 text-center text-xs text-muted">
                جزئیات بیشتری برای این تراکنش ثبت نشده است.
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export default function TransactionHistory({
  refreshKey = 0,
}: TransactionHistoryProps) {
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState<FetchResult | null>(null);
  const [expandedId, setExpandedId] = useState<string | number | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const requestKey = `${refreshKey}:${retryCount}`;
  const isLoading = result?.key !== requestKey;
  const transactions = useMemo(() => result?.data ?? [], [result]);
  const error = isLoading ? null : (result?.error ?? null);

  useEffect(() => {
    const controller = new AbortController();

    fetchStepTransactions(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setResult({ key: requestKey, data, error: null });
        setExpandedId(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          key: requestKey,
          data: [],
          error:
            err instanceof Error
              ? err.message
              : "دریافت تاریخچه تراکنش‌ها ناموفق بود.",
        });
      });

    return () => controller.abort();
  }, [requestKey]);

  const closePreview = useCallback(() => setPreviewUrl(null), []);
  const retry = () => setRetryCount((count) => count + 1);

  return (
    <section aria-label="تاریخچه تراکنش‌ها" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-black text-foreground sm:text-lg">
          تاریخچه تراکنش‌ها
        </h2>

        <button
          type="button"
          onClick={retry}
          disabled={isLoading}
          className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-xl px-3 text-xs font-semibold text-blue transition hover:bg-blue/10 active:bg-blue/10 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
        >
          <LuRefreshCw
            className={isLoading ? "animate-spin" : ""}
            aria-hidden
          />
          بروزرسانی
        </button>
      </div>

      {isLoading ? (
        <div
          role="status"
          className="space-y-3"
          aria-label="در حال دریافت تاریخچه"
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-[88px] animate-pulse rounded-2xl border border-border bg-black/[0.04] dark:bg-white/[0.04]"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-5 text-center"
        >
          <p className="text-sm leading-7 text-rose-600 dark:text-rose-400">
            {error}
          </p>
          <button
            type="button"
            onClick={retry}
            className="mt-3 inline-flex min-h-11 touch-manipulation items-center justify-center rounded-xl px-5 text-sm font-bold text-blue transition hover:bg-blue/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          >
            تلاش دوباره
          </button>
        </div>
      ) : transactions.length === 0 ? (
        <div className="rounded-2xl border border-border bg-black/[0.02] px-4 py-10 text-center dark:bg-white/[0.03]">
          <p className="text-sm font-semibold text-foreground">
            هنوز تراکنشی ثبت نکرده‌اید.
          </p>
          <p className="mt-2 text-xs leading-6 text-muted">
            پس از ثبت خرید، تراکنش‌های شما در این بخش نمایش داده می‌شوند.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((transaction) => (
            <TransactionItem
              key={transaction.id}
              transaction={transaction}
              expanded={expandedId === transaction.id}
              onPreview={setPreviewUrl}
              onToggle={() =>
                setExpandedId((current) =>
                  current === transaction.id ? null : transaction.id,
                )
              }
            />
          ))}
        </div>
      )}

      {previewUrl && <ImageLightbox url={previewUrl} onClose={closePreview} />}
    </section>
  );
}
