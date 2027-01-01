import {
  LuCalendarDays,
  LuChevronDown,
  LuGift,
  LuMessageSquare,
  LuUser,
} from "react-icons/lu";
import type { AdminTransaction } from "../_types/payment.types";
import {
  formatDate,
  formatNumber,
  formatPrice,
  getStatus,
  getStepType,
  toNumber,
} from "../_utils/payments";
import ReceiptThumbs from "./ReceiptThumbs";
import StatusBadge from "./StatusBadge";

const TYPE = {
  green: { label: "استپ سبز", dot: "bg-emerald-500" },
  purple: { label: "استپ بنفش", dot: "bg-violet-500" },
} as const;

interface Props {
  transaction: AdminTransaction;
  expanded: boolean;
  onToggle: () => void;
  onReview: (t: AdminTransaction) => void;
  onSendSteps: (userId: string) => void;
  onPreview: (url: string) => void;
}

export default function PaymentCard({
  transaction: t,
  expanded,
  onToggle,
  onReview,
  onSendSteps,
  onPreview,
}: Props) {
  const status = getStatus(t.status_transactin);
  const type = TYPE[getStepType(t.type)];
  const isPending = status === "pending";
  const detailsId = `payment-details-${t.id}`;

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-black/[0.02] shadow-sm transition-colors dark:bg-white/[0.03] dark:shadow-none ${
        expanded
          ? "border-blue/40"
          : isPending
            ? "border-amber-500/30 hover:border-amber-500/50"
            : "border-border hover:border-foreground/20"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={detailsId}
        className="flex min-h-[76px] w-full touch-manipulation items-center gap-3 p-3.5 text-right transition-colors hover:bg-black/[0.02] active:bg-black/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue dark:hover:bg-white/[0.02] dark:active:bg-white/[0.05] sm:p-4"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              aria-hidden
              className={`size-2.5 shrink-0 rounded-full ${type.dot}`}
            />
            <p className="truncate text-sm font-bold text-foreground">
              {type.label}
            </p>
            <span className="shrink-0 text-[11px] tabular-nums text-muted">
              #{formatNumber(toNumber(t.id))}
            </span>
          </div>

          <p className="mt-1 truncate text-xs text-muted">
            <span className="font-semibold text-foreground/80">
              {t.user?.username ?? "کاربر نامشخص"}
            </span>
            <span aria-hidden> · </span>
            <span className="tabular-nums">
              {formatNumber(toNumber(t.step_blancs))} استپ
            </span>
            <span aria-hidden> · </span>
            <span className="tabular-nums">
              {formatPrice(t.payment_blance)}
            </span>
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-3">
          <StatusBadge status={status} />
          <LuChevronDown
            aria-hidden
            className={`hidden size-5 text-muted transition-transform duration-300 motion-reduce:transition-none sm:block ${
              expanded ? "rotate-180 text-blue" : ""
            }`}
          />
        </div>

        <LuChevronDown
          aria-hidden
          className={`size-5 shrink-0 text-muted transition-transform duration-300 motion-reduce:transition-none sm:hidden ${
            expanded ? "rotate-180 text-blue" : ""
          }`}
        />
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
          <div className="space-y-3 border-t border-border p-3.5 sm:p-4">
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <LuCalendarDays className="shrink-0" aria-hidden />
              <time dateTime={t.created_at}>{formatDate(t.created_at)}</time>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-black/[0.04] p-3 text-sm dark:bg-white/[0.04]">
              <LuUser className="shrink-0 text-muted" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-foreground">
                  {t.user?.username ?? "کاربر نامشخص"}
                </p>
                {t.user?.phone && (
                  <p
                    dir="ltr"
                    className="truncate text-right text-xs tabular-nums text-muted"
                  >
                    {t.user.phone}
                  </p>
                )}
              </div>
              {t.user?.id && (
                <button
                  type="button"
                  onClick={() => onSendSteps(String(t.user!.id))}
                  className="inline-flex h-9 shrink-0 touch-manipulation items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-blue transition hover:bg-blue/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
                >
                  <LuGift aria-hidden />
                  ارسال استپ
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-black/[0.04] p-3 dark:bg-white/[0.04]">
                <p className="text-xs text-muted">تعداد استپ</p>
                <p className="mt-1 text-lg font-black tabular-nums text-foreground">
                  {formatNumber(toNumber(t.step_blancs))}
                </p>
              </div>
              <div className="rounded-xl bg-black/[0.04] p-3 dark:bg-white/[0.04]">
                <p className="text-xs text-muted">مبلغ پرداختی</p>
                <p className="mt-1 break-words text-sm font-bold tabular-nums text-foreground sm:text-base">
                  {formatPrice(t.payment_blance)}
                </p>
              </div>
            </div>

            {t.images.length > 0 && (
              <ReceiptThumbs images={t.images} onPreview={onPreview} />
            )}

            {t.message_admin?.trim() && (
              <div className="flex gap-2 rounded-xl border border-border p-3 text-xs leading-6 text-muted">
                <LuMessageSquare className="mt-1 shrink-0" aria-hidden />
                <p className="min-w-0 whitespace-pre-wrap break-words">
                  {t.message_admin}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => onReview(t)}
              className={`inline-flex h-11 w-full touch-manipulation items-center justify-center rounded-xl text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                isPending
                  ? "bg-blue text-white hover:opacity-90"
                  : "border border-border text-foreground hover:bg-black/5 dark:hover:bg-white/10"
              }`}
            >
              {isPending ? "بررسی و تصمیم‌گیری" : "تغییر وضعیت"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
