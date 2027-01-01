"use client";

import { LuBan, LuBell, LuCircleCheck, LuCircleX, LuClock3, LuDiamond } from "react-icons/lu";
import type { Widget } from "../_hooks/useWidget";
import type {
  LatestBan,
  LatestNotification,
  LatestRegistration,
  LatestTransaction,
} from "../_types/dashboard.types";
import {
  formatNumber,
  formatToman,
  initial,
  relativeTime,
  toNumber,
  txStatus,
  type TxStatus,
} from "../_utils/dashboard";
import { WidgetFrame } from "./Widget";

function Empty({ text }: { text: string }) {
  return (
    <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-xs text-muted">
      {text}
    </p>
  );
}

function Avatar({ name, tone = "bg-blue/10 text-blue" }: { name: string; tone?: string }) {
  return (
    <span
      aria-hidden
      className={`flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${tone}`}
    >
      {initial(name)}
    </span>
  );
}

const STATUS = {
  approved: {
    label: "تأیید شده",
    Icon: LuCircleCheck,
    cls: "border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  pending: {
    label: "در انتظار",
    Icon: LuClock3,
    cls: "border-amber-600/30 bg-amber-500/10 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400",
  },
  rejected: {
    label: "رد شده",
    Icon: LuCircleX,
    cls: "border-rose-600/25 bg-rose-600/10 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400",
  },
} as const;

function StatusBadge({ status }: { status: TxStatus }) {
  const { label, Icon, cls } = STATUS[status];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cls}`}
    >
      <Icon aria-hidden className="size-3" />
      {label}
    </span>
  );
}

/* ------------------------------ تراکنش‌ها ------------------------------ */

export function LatestTransactions({
  widget,
  className,
}: {
  widget: Widget<LatestTransaction[]>;
  className?: string;
}) {
  return (
    <WidgetFrame
      widget={widget}
      title="آخرین تراکنش‌ها"
      href="/admin/payments"
      linkLabel="همه تراکنش‌ها"
      skeleton="h-80"
      className={className}
    >
      {(rows) =>
        rows.length === 0 ? (
          <Empty text="هنوز تراکنشی ثبت نشده است." />
        ) : (
          <ul className="divide-y divide-border">
            {rows.slice(0, 6).map((t) => {
              const green = t.stepType === "green";
              return (
                <li key={t.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Avatar name={t.user?.username ?? "?"} />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-foreground">
                      {t.user?.username ?? "کاربر نامشخص"}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] leading-5 text-muted">
                      <LuDiamond
                        aria-hidden
                        className={`size-3 ${
                          green
                            ? "fill-emerald-500 text-emerald-500"
                            : "fill-violet-500 text-violet-500"
                        }`}
                      />
                      <span className="tabular-nums">
                        {formatNumber(toNumber(t.stepBlancsCount))} استپ
                      </span>
                      <span aria-hidden>·</span>
                      <span>{relativeTime(t.createdAt)}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-xs font-black tabular-nums text-foreground sm:text-sm">
                      {formatToman(toNumber(t.amount))}
                    </span>
                    <StatusBadge status={txStatus(t.status)} />
                  </div>
                </li>
              );
            })}
          </ul>
        )
      }
    </WidgetFrame>
  );
}

/* ------------------------------ ثبت‌نام‌ها ------------------------------ */

export function LatestRegistrations({
  widget,
  className,
}: {
  widget: Widget<LatestRegistration[]>;
  className?: string;
}) {
  return (
    <WidgetFrame
      widget={widget}
      title="آخرین ثبت‌نام‌ها"
      href="/admin/users"
      linkLabel="کاربران"
      skeleton="h-80"
      className={className}
    >
      {(rows) =>
        rows.length === 0 ? (
          <Empty text="هنوز ثبت‌نامی انجام نشده است." />
        ) : (
          <ul className="divide-y divide-border">
            {rows.slice(0, 6).map((u) => (
              <li key={u.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <Avatar name={u.username} tone="bg-violet-500/10 text-violet-600 dark:text-violet-400" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-foreground">{u.username}</p>
                  <p dir="ltr" className="truncate text-right text-[11px] tabular-nums text-muted">
                    {u.phone}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-muted">
                  {relativeTime(u.registeredAt)}
                </span>
              </li>
            ))}
          </ul>
        )
      }
    </WidgetFrame>
  );
}

/* ------------------------------ مسدودسازی‌ها ------------------------------ */

export function LatestBans({
  widget,
  className,
}: {
  widget: Widget<LatestBan[]>;
  className?: string;
}) {
  return (
    <WidgetFrame
      widget={widget}
      title="آخرین مسدودسازی‌ها"
      subtitle="برای نظارت بر تصمیم‌های مدیران"
      href="/admin/users"
      linkLabel="کاربران"
      skeleton="h-72"
      className={className}
    >
      {(rows) =>
        rows.length === 0 ? (
          <Empty text="کاربری مسدود نشده است." />
        ) : (
          <ul className="divide-y divide-border">
            {rows.slice(0, 5).map((b) => (
              <li key={b.banId} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400"
                >
                  <LuBan className="size-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-foreground">
                    {b.user?.username ?? "کاربر نامشخص"}
                  </p>
                  <p className="mt-0.5 line-clamp-1 break-words text-xs leading-5 text-muted">
                    {b.reason || "بدون دلیل"}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-5 text-muted">
                    توسط <span className="font-semibold text-foreground/80">{b.bannedBy}</span>
                    <span aria-hidden> · </span>
                    {relativeTime(b.bannedAt)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )
      }
    </WidgetFrame>
  );
}

/* ------------------------------ اطلاعیه‌ها ------------------------------ */

function notificationText(n: LatestNotification): string {
  const block = Array.isArray(n.content)
    ? n.content.find((c) => c?.type === "text" && c.value)
    : null;
  return (block?.value ?? "").replace(/\s+/g, " ").trim();
}

export function LatestNotifications({
  widget,
  className,
}: {
  widget: Widget<LatestNotification[]>;
  className?: string;
}) {
  return (
    <WidgetFrame
      widget={widget}
      title="آخرین اطلاعیه‌ها"
      href="/admin/notifications"
      linkLabel="اطلاعیه‌ها"
      skeleton="h-72"
      className={className}
    >
      {(rows) =>
        rows.length === 0 ? (
          <Empty text="اطلاعیه‌ای ارسال نشده است." />
        ) : (
          <ul className="divide-y divide-border">
            {rows.slice(0, 3).map((n) => (
              <li key={n.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400"
                >
                  <LuBell className="size-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-foreground">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 break-words text-xs leading-5 text-muted">
                    {notificationText(n)}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-5 text-muted">
                    {n.sender_name ? `${n.sender_name} · ` : ""}
                    {relativeTime(n.created_at)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )
      }
    </WidgetFrame>
  );
}
