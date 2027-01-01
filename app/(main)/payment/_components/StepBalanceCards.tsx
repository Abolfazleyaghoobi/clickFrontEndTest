"use client";

import { FaDiamond } from "react-icons/fa6";
import { useStepBalance } from "../_hooks/useStepBalance";
import { formatNumber } from "../_utils/steps";

const CARDS = [
  {
    key: "green",
    label: "استپ سبز",
    box: "border-emerald-500/40 bg-emerald-500/10",
    text: "text-emerald-400",
  },
  {
    key: "purple",
    label: "استپ بنفش",
    box: "border-violet-500/40 bg-violet-500/10",
    text: "text-violet-400",
  },
] as const;

/** در صفحه‌ی پروفایل هم قابل استفاده است */
export default function StepBalanceCards({
  enabled = true,
}: {
  enabled?: boolean;
}) {
  const { balance, isLoading, failed, retry } = useStepBalance(enabled);

  return (
    <section aria-label="موجودی استپ">
      <div className="grid grid-cols-2 gap-3">
        {CARDS.map(({ key, label, box, text }) => (
          <div key={key} className={`rounded-2xl border p-4 ${box}`}>
            <div
              className={`flex items-center gap-2 text-sm font-bold ${text}`}
            >
              <FaDiamond aria-hidden /> {label}
            </div>
            {isLoading ? (
              <div className="mt-3 h-9 w-14 animate-pulse rounded-lg bg-white/10" />
            ) : (
              <p className="mt-3 text-4xl font-black tabular-nums text-foreground">
                {balance ? formatNumber(balance[key]) : "—"}
              </p>
            )}
          </div>
        ))}
      </div>
      {failed && (
        <p role="alert" className="mt-2 text-center text-xs text-muted">
          دریافت موجودی انجام نشد.{" "}
          <button
            type="button"
            onClick={retry}
            className="font-semibold text-blue"
          >
            تلاش دوباره
          </button>
        </p>
      )}
    </section>
  );
}
