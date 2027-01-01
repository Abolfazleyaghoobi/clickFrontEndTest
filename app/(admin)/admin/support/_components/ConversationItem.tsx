"use client";

import type { SupportConversation } from "../_types/admin-support.types";

interface Props {
  conversation: SupportConversation;
  active: boolean;
  onClick: () => void;
}

function formatTime(date: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
}

export default function ConversationItem({
  conversation,
  active,
  onClick,
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        group flex w-full cursor-pointer items-center gap-3
        rounded-[12px] px-3 py-3 text-right
        transition-all duration-200
        ${
          active
            ? "border border-sky-400/15 bg-sky-400/[0.11]"
            : "border border-transparent hover:bg-white/[0.045]"
        }
      `}
    >
      <div className="relative shrink-0">
        <div className="flex size-12 items-center justify-center overflow-hidden rounded-full border border-white/[0.08] bg-gradient-to-br from-sky-500/30 to-indigo-500/30 text-sm font-bold text-sky-100">
          {conversation.user.avatarUrl ? (
            <img
              src={conversation.user.avatarUrl}
              alt={conversation.user.name}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitials(conversation.user.name)
          )}
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between gap-2">
          <p
            className={`truncate text-[13px] ${
              conversation.unreadCount > 0
                ? "font-bold text-white"
                : "font-semibold text-slate-200"
            }`}
          >
            {conversation.user.name}
          </p>

          <span className="shrink-0 text-[10px] text-slate-500">
            {formatTime(conversation.lastMessageAt)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs text-slate-400">
            {conversation.lastMessage}
          </p>

          {conversation.unreadCount > 0 && (
            <span className="flex size-[19px] shrink-0 items-center justify-center rounded-full bg-sky-500 text-[10px] font-bold text-white shadow-lg shadow-sky-500/20">
              {conversation.unreadCount}
            </span>
          )}
        </div>

        <p className="mt-1 truncate text-[10px] text-slate-600">
          @{conversation.user.username}
        </p>
      </div>
    </button>
  );
}
