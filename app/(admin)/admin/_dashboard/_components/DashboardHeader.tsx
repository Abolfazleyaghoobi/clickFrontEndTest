"use client";

import { LuRefreshCw } from "react-icons/lu";

export default function DashboardHeader({
  onRefresh,
  refreshing,
}: {
  onRefresh: () => void;
  refreshing: boolean;
}) {
  return (
    <header className="space-y-3 sm:flex sm:items-center sm:justify-between sm:gap-3 sm:space-y-0">
      <div className="min-w-0">
        <h1 className="text-xl font-black text-foreground sm:text-2xl">
          داشبورد
        </h1>
        <p className="mt-1 text-xs leading-6 text-muted sm:text-sm">
          خلاصهٔ وضعیت پلتفرم و کارهایی که منتظر شما هستند
        </p>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={refreshing}
        className="inline-flex h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-black/5 active:bg-black/10 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue dark:hover:bg-white/10 sm:h-11 sm:w-auto sm:text-xs"
      >
        <LuRefreshCw className={refreshing ? "animate-spin" : ""} aria-hidden />
        بروزرسانی
      </button>
    </header>
  );
}
