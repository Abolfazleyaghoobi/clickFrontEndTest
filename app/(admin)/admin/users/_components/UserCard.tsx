"use client";

import {
  Ban,
  CalendarDays,
  Diamond,
  Info,
  Layers,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";

import type { BanRecord, User } from "../_types/user.types";
import {
  displayName,
  formatDate,
  formatNumber,
  getStatus,
  resolveAvatar,
  toNumber,
} from "../_utils/users";

type Props = {
  user: User;
  ban?: BanRecord;
  onBan: (user: User) => void;
  onUnban: (user: User) => void;
  onInfo: (user: User) => void;
};

const statusConfig = {
  active: {
    label: "فعال",
    className: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    dot: "bg-emerald-400",
  },
  inactive: {
    label: "غیرفعال",
    className: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    dot: "bg-amber-400",
  },
  banned: {
    label: "مسدود",
    className: "border-red-400/30 bg-red-400/10 text-red-300",
    dot: "bg-red-400",
  },
} as const;

export default function UserCard({ user, ban, onBan, onUnban, onInfo }: Props) {
  const statusKey = getStatus(user.status);
  const status = statusConfig[statusKey];
  const isBanned = statusKey === "banned";

  const name = displayName(user);
  const avatar = resolveAvatar(user.profile?.avatar_url);

  return (
    <article
      className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-white/[0.03] shadow-[0_8px_30px_rgba(2,8,23,0.35)] ${
        isBanned ? "border-red-400/25" : "border-white/[0.1]"
      }`}
    >
      {/* Header */}
      <div className="p-3.5 sm:p-4">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-blue/15 text-base font-bold text-sky-200 ring-1 ring-blue/25">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatar}
                alt=""
                loading="lazy"
                className="size-full object-cover"
              />
            ) : (
              name.charAt(0).toUpperCase()
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-sm font-bold text-white sm:text-base">
              {name}
            </h2>
            <p
              dir="ltr"
              className="mt-0.5 truncate text-right text-xs text-white/45"
            >
              @{user.username}
            </p>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${status.className}`}
          >
            <span className={`size-1.5 rounded-full ${status.dot}`} />
            {status.label}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-white/[0.05] px-3 py-2.5">
          <Phone size={15} className="shrink-0 text-sky-300" />
          <span
            dir="ltr"
            className="min-w-0 flex-1 truncate text-right text-sm font-bold tabular-nums tracking-wide text-white"
          >
            {user.phone}
          </span>
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col gap-3 border-t border-white/[0.08] p-3.5 sm:p-4">
        {isBanned && (
          <div className="rounded-xl border border-red-400/25 bg-red-500/[0.07] p-3">
            <p className="text-xs font-semibold text-red-300">دلیل مسدودیت</p>
            <p className="mt-1.5 line-clamp-2 break-words text-sm leading-7 text-red-100/85">
              {ban?.message || "دلیلی ثبت نشده است."}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3">
            <p className="flex items-center gap-2 text-xs text-emerald-200/80">
              <Diamond
                aria-hidden
                size={14}
                className="shrink-0 fill-emerald-400 text-emerald-300"
              />
              استپ سبز
            </p>
            <p className="mt-1.5 text-xl font-black tabular-nums text-white">
              {formatNumber(toNumber(user.step_balance_green))}
            </p>
          </div>

          <div className="rounded-xl border border-violet-400/20 bg-violet-400/[0.06] p-3">
            <p className="flex items-center gap-2 text-xs text-violet-200/80">
              <Diamond
                aria-hidden
                size={14}
                className="shrink-0 fill-violet-400 text-violet-300"
              />
              استپ بنفش
            </p>
            <p className="mt-1.5 text-xl font-black tabular-nums text-white">
              {formatNumber(toNumber(user.step_balance_purple))}
            </p>
          </div>
        </div>

        <dl className="space-y-2.5 rounded-xl bg-white/[0.04] p-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-white/50">
              <Star size={14} />
              سطح
            </dt>
            <dd className="font-bold tabular-nums text-white">
              {formatNumber(toNumber(user.level))}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-white/50">
              <Layers size={14} />
              در حال مطالعه
            </dt>
            <dd className="font-bold tabular-nums text-white">
              {formatNumber(user.study_desk_users?.length ?? 0)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-white/50">
              <CalendarDays size={14} />
              عضویت
            </dt>
            <dd className="text-xs font-semibold text-white/85">
              {formatDate(user.created_at)}
            </dd>
          </div>
        </dl>

        {/* دکمه‌ها همیشه ته کارت */}
        <div className="mt-auto">
          {isBanned ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onInfo(user)}
                className="inline-flex h-11 touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-white/[0.12] text-xs font-semibold text-white/80 transition hover:bg-white/[0.06]"
              >
                <Info size={15} />
                جزئیات
              </button>
              <button
                type="button"
                onClick={() => onUnban(user)}
                className="inline-flex h-11 touch-manipulation items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white transition hover:bg-emerald-500"
              >
                <ShieldCheck size={15} />
                رفع مسدودیت
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onBan(user)}
              className="inline-flex h-11 w-full touch-manipulation items-center justify-center gap-2 rounded-xl border border-red-400/35 text-xs font-semibold text-red-300 transition hover:bg-red-500/10"
            >
              <Ban size={15} />
              مسدود کردن کاربر
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
