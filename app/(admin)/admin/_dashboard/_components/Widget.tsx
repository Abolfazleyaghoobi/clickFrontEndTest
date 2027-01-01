"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { LuArrowLeft, LuTrendingDown, LuTrendingUp } from "react-icons/lu";
import type { Widget } from "../_hooks/useWidget";
import { formatNumber } from "../_utils/dashboard";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-border bg-black/[0.02] shadow-sm dark:bg-white/[0.03] dark:shadow-none ${className}`}
    >
      {children}
    </section>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`animate-pulse rounded-xl bg-black/[0.06] dark:bg-white/[0.06] ${className}`}
    />
  );
}

function CardHeader({
  title,
  subtitle,
  href,
  linkLabel,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 p-4 pb-3 sm:p-5 sm:pb-3">
      <div className="min-w-0">
        <h2 className="truncate text-sm font-black text-foreground sm:text-base">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-0.5 text-[11px] leading-5 text-muted sm:text-xs">
            {subtitle}
          </p>
        )}
      </div>

      {href && (
        <Link
          href={href}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-blue transition hover:bg-blue/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
        >
          {linkLabel}
          <LuArrowLeft aria-hidden className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

function ErrorBox({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-4 text-center"
    >
      <p className="text-xs leading-6 text-rose-600 dark:text-rose-400">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 inline-flex min-h-10 items-center justify-center rounded-lg px-4 text-xs font-bold text-blue transition hover:bg-blue/10"
      >
        تلاش دوباره
      </button>
    </div>
  );
}

/** کارت بزرگ ویجت: اسکلتون، خطا، پنهان‌شدن با ۴۰۳ و نمایش محتوا */
export function WidgetFrame<T>({
  widget,
  title,
  subtitle,
  href,
  linkLabel = "مشاهدهٔ همه",
  skeleton = "h-60",
  className = "",
  children,
}: {
  widget: Widget<T>;
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  skeleton?: string;
  className?: string;
  children: (data: T) => ReactNode;
}) {
  const { state, retry } = widget;

  if (state.status === "forbidden") return null;

  if (state.status === "loading") {
    return (
      <Card className={className}>
        <div role="status" aria-label="در حال دریافت اطلاعات" className="space-y-4 p-4 sm:p-5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className={skeleton} />
        </div>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader title={title} subtitle={subtitle} href={href} linkLabel={linkLabel} />
      <div className="px-4 pb-4 sm:px-5 sm:pb-5">
        {state.status === "error" ? (
          <ErrorBox message={state.message} onRetry={retry} />
        ) : (
          children(state.data)
        )}
      </div>
    </Card>
  );
}

/** جایگاه کوچک برای کارت‌های آمار */
export function StatSlot<T>({
  widget,
  skeleton = "h-[104px]",
  children,
}: {
  widget: Widget<T>;
  skeleton?: string;
  children: (data: T) => ReactNode;
}) {
  const { state, retry } = widget;

  if (state.status === "forbidden") return null;
  if (state.status === "loading") {
    return <Skeleton className={`${skeleton} border border-border`} />;
  }
  if (state.status === "error") {
    return (
      <button
        type="button"
        onClick={retry}
        className={`flex ${skeleton} w-full flex-col items-center justify-center gap-1 rounded-2xl border border-rose-500/25 bg-rose-500/5 px-2 text-center text-[11px] leading-5 text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400`}
      >
        <span>{state.message}</span>
        <span className="font-bold text-blue">تلاش دوباره</span>
      </button>
    );
  }

  return <>{children(state.data)}</>;
}

export function TrendChip({
  pct,
  fromZero,
}: {
  pct: number | null;
  fromZero?: boolean;
}) {
  if (pct === null && !fromZero) return null;

  const up = fromZero || (pct ?? 0) >= 0;
  const Icon = up ? LuTrendingUp : LuTrendingDown;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
        up
          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
      }`}
    >
      <Icon aria-hidden className="size-3" />
      {fromZero ? "رشد از صفر" : `${formatNumber(Math.round(Math.abs(pct ?? 0)))}٪`}
    </span>
  );
}
