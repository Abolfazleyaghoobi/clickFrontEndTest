import type { LeaderboardPeriod } from "../_types/leaderboard";
import { PERIOD_LABELS } from "../_utils/leaderboard";

interface PeriodFilterProps {
  value: LeaderboardPeriod;
  onChange: (period: LeaderboardPeriod) => void;
}

const PERIODS: LeaderboardPeriod[] = ["weekly", "monthly", "yearly", "level"];

export default function PeriodFilter({ value, onChange }: PeriodFilterProps) {
  return (
    <div className="mb-8 flex justify-center sm:mb-10">
      <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-border bg-white/[0.02] p-1">
        {PERIODS.map((period) => {
          const isActive = period === value;

          return (
            <button
              key={period}
              type="button"
              onClick={() => onChange(period)}
              className={`
                relative rounded-xl px-3.5 py-2 text-xs font-semibold
                transition-all duration-300
                sm:px-4 sm:text-sm
                ${
                  isActive
                    ? "bg-blue text-white shadow-[0_6px_16px_rgba(23,105,255,0.35)]"
                    : "text-muted hover:bg-white/[0.04] hover:text-foreground"
                }
              `}
            >
              {PERIOD_LABELS[period]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
