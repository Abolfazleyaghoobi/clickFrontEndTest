"use client";

import { RefreshCw } from "lucide-react";

type Props = {
  onRefresh: () => void;
  loading: boolean;
};

export default function UsersHeader({ onRefresh, loading }: Props) {
  return (
    <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          کاربران
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-6 text-white/35">
          کاربران پلتفرم را مدیریت کنید و وضعیت فعالیت آن‌ها را مشاهده کنید.
        </p>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="flex h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 text-sm font-semibold text-white/80 transition hover:bg-white/[0.06] active:scale-[0.98] disabled:opacity-50 sm:h-11 sm:w-auto sm:text-xs"
      >
        <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
        بروزرسانی
      </button>
    </header>
  );
}
