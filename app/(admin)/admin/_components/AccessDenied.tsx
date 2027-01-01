"use client";

import { LuLock } from "react-icons/lu";

export default function AccessDenied() {
  return (
    <div
      role="status"
      className="flex min-h-[70dvh] items-center justify-center px-2 py-10"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border bg-black/[0.02] px-6 py-10 text-center shadow-sm dark:bg-white/[0.03] dark:shadow-none sm:px-10 sm:py-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 left-1/2 size-56 -translate-x-1/2 rounded-full bg-rose-500/15 blur-3xl"
        />

        <div className="relative mx-auto flex size-16 items-center justify-center">
          <span className="relative flex size-16 items-center justify-center rounded-2xl border border-rose-400/30 bg-gradient-to-b from-rose-400/20 to-rose-600/10 text-rose-500 shadow-[0_10px_30px_-10px_rgba(244,63,94,0.55)] dark:text-rose-400">
            <LuLock className="size-8" aria-hidden />
          </span>
        </div>

        <h1 className="relative mt-6 text-xl font-black text-foreground sm:text-2xl">
          شما به این صفحه دسترسی ندارید
        </h1>

        <p className="relative mt-3 text-sm leading-7 text-muted">
          دسترسی نقش فعلی شما به این بخش محدود شده است. اگر فکر می‌کنید این یک
          اشتباه است، از ادمین اصلی بخواهید دسترسی لازم را برای نقش شما فعال
          کند.
        </p>

      </div>
    </div>
  );
}
