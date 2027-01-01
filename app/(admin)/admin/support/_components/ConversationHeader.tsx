"use client";

import { FiArrowRight, FiMessageCircle, FiUser } from "react-icons/fi";
import type { SupportConversation } from "../_types/admin-support.types";

interface Props {
  conversation: SupportConversation;
  onBack: () => void;
}

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("");
}

export default function ConversationHeader({
  conversation,
  onBack,
}: Props) {
  return (
    <header className="flex h-[76px] shrink-0 items-center gap-3 border-b border-white/[0.07] bg-[#091b37] px-3 sm:px-5">
      <button
        type="button"
        onClick={onBack}
        aria-label="بازگشت به گفتگوها"
        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-white lg:hidden"
      >
        <FiArrowRight size={19} />
      </button>

      <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-400/15 bg-gradient-to-br from-sky-500/30 to-indigo-500/30 text-sm font-bold text-sky-100">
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

      <div className="min-w-0 flex-1">
        <h2 className="truncate text-sm font-bold text-white">
          {conversation.user.name}
        </h2>
        <p className="mt-1 truncate text-[11px] text-slate-500">
          @{conversation.user.username}
        </p>
      </div>

      <div className="hidden items-center gap-2 rounded-full border border-emerald-400/10 bg-emerald-400/[0.06] px-3 py-2 sm:flex">
        <span className="size-1.5 rounded-full bg-emerald-400" />
        <span className="text-[10px] font-medium text-emerald-300">
          گفتگو فعال
        </span>
      </div>

      <div className="flex size-9 items-center justify-center rounded-lg bg-white/[0.035] text-slate-500">
        <FiMessageCircle size={17} />
      </div>
    </header>
  );
}
