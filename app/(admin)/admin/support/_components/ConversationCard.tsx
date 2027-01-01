"use client";

import type { AdminSupportConversation } from "../_types/admin-support.types";

interface Props {
  conversation: AdminSupportConversation;
  onClick: () => void;
}

const formatTime = (date: string) => {
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "";

  const now = new Date();

  if (value.toDateString() === now.toDateString()) {
    return value.toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return value.toLocaleDateString("fa-IR", {
    month: "short",
    day: "numeric",
  });
};

export default function ConversationCard({ conversation, onClick }: Props) {
  const { user, lastMessage, lastMessageAt, unreadCount } = conversation;
  const hasUnread = unreadCount > 0;

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`باز کردن گفتگوی ${user.name}${hasUnread ? `، ${unreadCount} پیام خوانده‌نشده` : ""}`}
      className={`
        group relative flex min-h-[112px] w-full min-w-0 cursor-pointer
        items-center gap-3.5 overflow-hidden rounded-[19px]
        border p-4 text-right
        transition-all duration-200
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60
        ${
          hasUnread
            ? "border-sky-400/[0.20] bg-gradient-to-l from-[#132a43] to-[#101d31] shadow-[0_5px_22px_rgba(0,0,0,0.13)] hover:border-sky-300/35 hover:from-[#18344f] hover:to-[#12243a]"
            : "border-white/[0.055] bg-[#101b2d] hover:border-white/[0.12] hover:bg-[#142238]"
        }
      `}
    >
      {/* Avatar */}
      <div className="relative shrink-0">
        <div
          className={`
            flex size-[54px] items-center justify-center overflow-hidden
            rounded-[17px] border text-base font-bold
            transition-transform duration-200 group-hover:scale-[1.04]
            ${
              hasUnread
                ? "border-sky-300/20 bg-gradient-to-br from-sky-400/25 via-blue-500/20 to-indigo-500/30 text-sky-200"
                : "border-white/[0.08] bg-gradient-to-br from-slate-500/20 to-slate-700/30 text-slate-300"
            }
          `}
        >
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-full w-full object-cover"
            />
          ) : (
            initials
          )}
        </div>

      </div>

      {/* Conversation details */}
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <span
            className={`truncate text-[13px] font-bold transition-colors ${
              hasUnread
                ? "text-white group-hover:text-sky-200"
                : "text-slate-200 group-hover:text-white"
            }`}
          >
            {user.name}
          </span>

          <span
            className={`shrink-0 text-[10px] tabular-nums ${
              hasUnread ? "font-semibold text-sky-300" : "text-slate-500"
            }`}
          >
            {formatTime(lastMessageAt)}
          </span>
        </div>

        <p className="mt-1 truncate text-[10px] text-slate-500" dir="ltr">
          @{user.username}
        </p>

        <div className="mt-3 flex min-w-0 items-center justify-between gap-2">
          <p
            className={`min-w-0 flex-1 truncate text-[11px] leading-6 ${
              hasUnread
                ? "font-semibold text-slate-200"
                : "text-slate-400"
            }`}
          >
            {lastMessage || "هنوز پیامی ارسال نشده است"}
          </p>

          {hasUnread && (
            <span
              className="flex h-[23px] min-w-[23px] shrink-0 items-center justify-center rounded-full bg-sky-400 px-1.5 text-[10px] font-extrabold leading-none text-[#071426] shadow-[0_2px_10px_rgba(56,189,248,0.20)]"
              title={`${unreadCount} پیام خوانده‌نشده`}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </div>
      </div>

      {/* Navigation indicator */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="size-4 shrink-0 text-slate-600 transition-all duration-200 group-hover:-translate-x-1 group-hover:text-sky-300"
      >
        <path d="m15 18-6-6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
