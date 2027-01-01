import { LuBanknote, LuCircleCheck, LuCircleX, LuClock3 } from "react-icons/lu";
import type { AdminTransaction } from "../_types/payment.types";
import {
  formatNumber,
  formatPrice,
  getStatus,
  toNumber,
} from "../_utils/payments";

export default function PaymentStats({
  transactions,
}: {
  transactions: AdminTransaction[];
}) {
  let pending = 0;
  let approved = 0;
  let rejected = 0;
  let income = 0;

  for (const t of transactions) {
    const s = getStatus(t.status_transactin);
    if (s === "pending") pending += 1;
    if (s === "rejected") rejected += 1;
    if (s === "approved") {
      approved += 1;
      income += toNumber(t.payment_blance);
    }
  }

  const items = [
    {
      label: "در انتظار",
      value: formatNumber(pending),
      Icon: LuClock3,
      tone: "text-amber-600 bg-amber-500/10 dark:text-amber-400",
    },
    {
      label: "تأیید شده",
      value: formatNumber(approved),
      Icon: LuCircleCheck,
      tone: "text-emerald-600 bg-emerald-500/10 dark:text-emerald-400",
    },
    {
      label: "رد شده",
      value: formatNumber(rejected),
      Icon: LuCircleX,
      tone: "text-rose-600 bg-rose-500/10 dark:text-rose-400",
    },
    {
      label: "مجموع تأیید شده",
      value: formatPrice(income),
      Icon: LuBanknote,
      tone: "text-blue bg-blue/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(({ label, value, Icon, tone }) => (
        <div
          key={label}
          className="flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-black/[0.02] p-3 dark:bg-white/[0.03] sm:p-4"
        >
          <span
            aria-hidden
            className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${tone}`}
          >
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] text-muted sm:text-xs">{label}</p>
            <p className="mt-0.5 break-words text-sm font-black tabular-nums text-foreground sm:text-base">
              {value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
