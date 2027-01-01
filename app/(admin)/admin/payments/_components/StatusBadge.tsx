import { LuCircleCheck, LuCircleX, LuClock3 } from "react-icons/lu";
import type { PaymentStatus } from "../_types/payment.types";

const CONFIG = {
  approved: {
    label: "تأیید شده",
    Icon: LuCircleCheck,
    className:
      "border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  pending: {
    label: "در انتظار بررسی",
    Icon: LuClock3,
    className:
      "border-amber-600/30 bg-amber-500/10 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400",
  },
  rejected: {
    label: "رد شده",
    Icon: LuCircleX,
    className:
      "border-rose-600/25 bg-rose-600/10 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400",
  },
} as const;

export default function StatusBadge({ status }: { status: PaymentStatus }) {
  const { label, Icon, className } = CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:text-xs ${className}`}
    >
      <Icon aria-hidden />
      {label}
    </span>
  );
}
