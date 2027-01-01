"use client";

import { useState } from "react";
import {
  FiCheck,
  FiClock,
  FiCopy,
  FiEye,
  FiEyeOff,
  FiKey,
  FiPhone,
  FiShield,
  FiTrash2,
} from "react-icons/fi";

import type { Mentor } from "../_types/admin.types";
import { alpha, formatDate, mentorName, roleColor } from "../_utils/admins";

type Props = {
  admin: Mentor;
  secret?: string;
  onChangeRole: (admin: Mentor) => void;
  onResetPassword: (admin: Mentor) => void;
  onDelete: (admin: Mentor) => void;
};

export default function AdminCard({
  admin,
  secret,
  onChangeRole,
  onResetPassword,
  onDelete,
}: Props) {
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);

  const name = mentorName(admin);
  const code = secret ?? admin.password ?? null;
  const color = roleColor(admin.role);

  const copyCode = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard در برخی مرورگرها/HTTP در دسترس نیست
    }
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-black/[0.02] p-4 shadow-sm transition-all duration-300 hover:border-sky-400/40 hover:shadow-[0_20px_50px_-25px_rgba(56,189,248,0.35)] dark:bg-white/[0.03] dark:shadow-none sm:p-5">
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sky-400/10 blur-3xl transition-opacity duration-500 group-hover:bg-sky-400/20" />

      {/* Header */}
      <div className="relative flex items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-500 text-lg font-bold uppercase text-[#06111e]">
          {name.charAt(0)}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-foreground">{name}</h3>
          <p className="mt-0.5 text-xs text-muted">شناسه #{admin.id}</p>
        </div>

        {admin.role ? (
          <span
            style={{
              backgroundColor: alpha(color, "26"),
              color,
              borderColor: alpha(color, "4d"),
            }}
            className="inline-flex max-w-[45%] shrink-0 items-center gap-1.5 truncate rounded-full border px-2.5 py-1 text-[11px] font-bold"
          >
            <FiShield size={12} className="shrink-0" />
            <span className="truncate">{admin.role.name}</span>
          </span>
        ) : (
          <span className="shrink-0 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">
            بدون نقش
          </span>
        )}
      </div>

      {/* Info */}
      <dl className="relative mt-4 divide-y divide-border rounded-xl border border-border bg-black/[0.02] text-sm dark:bg-white/[0.02]">
        <div className="flex items-center justify-between gap-3 px-3.5 py-3">
          <dt className="flex items-center gap-2 text-xs text-muted">
            <FiPhone size={14} />
            شماره
          </dt>
          <dd>
            <a
              href={`tel:${admin.phone ?? ""}`}
              dir="ltr"
              className="font-mono text-xs font-semibold text-foreground transition-colors hover:text-sky-500"
            >
              {admin.phone ?? "—"}
            </a>
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
          <dt className="flex items-center gap-2 text-xs text-muted">
            <FiKey size={14} />
            کد ورود
          </dt>

          <dd className="flex items-center gap-1">
            <span
              dir="ltr"
              className="rounded-lg bg-violet-500/10 px-2.5 py-1 font-mono text-xs tracking-[3px] text-violet-700 dark:text-violet-300"
            >
              {code ? (showCode ? code : "••••••") : "مخفی"}
            </span>

            <button
              type="button"
              onClick={() => setShowCode((prev) => !prev)}
              disabled={!code}
              aria-label={showCode ? "پنهان کردن کد" : "نمایش کد"}
              className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-black/5 hover:text-foreground disabled:opacity-30 dark:hover:bg-white/10 sm:size-8"
            >
              {showCode ? <FiEyeOff size={14} /> : <FiEye size={14} />}
            </button>

            <button
              type="button"
              onClick={copyCode}
              disabled={!code}
              aria-label="کپی کد"
              className={`flex size-10 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-black/5 disabled:opacity-30 dark:hover:bg-white/10 sm:size-8 ${
                copied ? "text-emerald-500" : "text-muted hover:text-foreground"
              }`}
            >
              {copied ? <FiCheck size={14} /> : <FiCopy size={14} />}
            </button>
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 px-3.5 py-3">
          <dt className="flex items-center gap-2 text-xs text-muted">
            <FiClock size={14} />
            آخرین فعالیت
          </dt>
          <dd className="text-xs text-foreground">
            {admin.user?.last_active_at
              ? formatDate(admin.user.last_active_at)
              : "هنوز فعالیتی نداشته"}
          </dd>
        </div>
      </dl>

      {/* Footer */}
      <div className="relative mt-auto pt-4">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChangeRole(admin)}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-400/25 bg-sky-400/[0.08] px-3 text-xs font-semibold text-sky-700 transition-all hover:bg-sky-400/[0.16] active:scale-95 dark:text-sky-300 sm:h-10"
          >
            <FiShield size={14} />
            تغییر نقش
          </button>

          <button
            type="button"
            onClick={() => onResetPassword(admin)}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-violet-400/25 bg-violet-400/[0.08] px-3 text-xs font-semibold text-violet-700 transition-all hover:bg-violet-400/[0.16] active:scale-95 dark:text-violet-300 sm:h-10"
          >
            <FiKey size={14} />
            تغییر کد
          </button>

          <button
            type="button"
            onClick={() => onDelete(admin)}
            aria-label="حذف ادمین"
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border text-muted transition-all hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-500 active:scale-95 sm:size-10"
          >
            <FiTrash2 size={16} />
          </button>
        </div>

        <p className="mt-3 border-t border-border pt-3 text-[11px] text-muted">
          ارتقا به ادمین: {formatDate(admin.created_at)}
        </p>
      </div>
    </article>
  );
}
