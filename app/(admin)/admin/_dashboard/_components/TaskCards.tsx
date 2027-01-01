"use client";

import Link from "next/link";
import type { IconType } from "react-icons";
import {
  LuClock3,
  LuFileCode,
  LuMessageCircle,
  LuMic,
} from "react-icons/lu";
import type { Widget } from "../_hooks/useWidget";
import type { CountResult } from "../_types/dashboard.types";
import { formatNumber } from "../_utils/dashboard";
import { StatSlot } from "./Widget";

interface Props {
  pendingTransactions: Widget<CountResult>;
  unscoredProjects: Widget<CountResult>;
  unscoredConferences: Widget<CountResult>;
  unansweredSupport: Widget<CountResult>;
}

function TaskCard({
  count,
  label,
  href,
  icon: Icon,
}: {
  count: number;
  label: string;
  href: string;
  icon: IconType;
}) {
  const active = count > 0;

  return (
    <Link
      href={href}
      className={`group relative flex min-h-[92px] touch-manipulation items-center justify-between gap-2 overflow-hidden rounded-2xl border p-3.5 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue motion-reduce:hover:translate-y-0 sm:p-4 ${
        active
          ? "border-amber-500/40 bg-amber-500/[0.07] hover:border-amber-500/70"
          : "border-border bg-black/[0.02] hover:border-foreground/25 dark:bg-white/[0.03]"
      }`}
    >
      {active && (
        <span
          aria-hidden
          className="absolute right-2.5 top-2.5 size-2 rounded-full bg-amber-500 motion-safe:animate-pulse"
        />
      )}

      <div className="min-w-0">
        <p
          className={`text-2xl font-black tabular-nums sm:text-3xl ${
            active ? "text-amber-600 dark:text-amber-400" : "text-foreground"
          }`}
        >
          {formatNumber(count)}
        </p>
        <p className="mt-1 text-[11px] leading-5 text-muted sm:text-xs">
          {label}
        </p>
      </div>

      <span
        aria-hidden
        className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none ${
          active
            ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
            : "bg-black/5 text-muted dark:bg-white/10"
        }`}
      >
        <Icon className="size-5" />
      </span>
    </Link>
  );
}

export default function TaskCards(props: Props) {
  const items = [
    { w: props.pendingTransactions, label: "تراکنش در انتظار بررسی", href: "/admin/payments", icon: LuClock3 },
    { w: props.unscoredProjects, label: "پروژهٔ بدون نمره", href: "/admin/submissions", icon: LuFileCode },
    { w: props.unscoredConferences, label: "کنفرانس منتظر نمره", href: "/admin/conferences", icon: LuMic },
    { w: props.unansweredSupport, label: "پیام پشتیبانی بی‌پاسخ", href: "/admin/support", icon: LuMessageCircle },
  ];

  return (
    <section
      aria-label="کارهای منتظر اقدام"
      className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4"
    >
      {items.map((item) => (
        <StatSlot key={item.href} widget={item.w} skeleton="h-[92px]">
          {(data) => (
            <TaskCard
              count={data.count}
              label={item.label}
              href={item.href}
              icon={item.icon}
            />
          )}
        </StatSlot>
      ))}
    </section>
  );
}
