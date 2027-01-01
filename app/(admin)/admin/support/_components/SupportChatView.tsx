"use client";

import { useEffect, useRef } from "react";
import { FiArrowRight } from "react-icons/fi";
import ChatInput from "@/app/(main)/support/_components/ChatInput";
import { useAdminChat } from "../_hooks/useAdminChat";
import type { AdminSupportConversation } from "../_types/admin-support.types";
import AdminChatMessages from "./AdminChatMessages";

interface Props {
  roomId: string;
  user?: AdminSupportConversation["user"];
  onBack: () => void;
}

export default function SupportChatView({ roomId, user, onBack }: Props) {
  const { messages, ready, loading, error, send, retry, resend } =
    useAdminChat(roomId);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const name = user?.name ?? `گفتگوی ${roomId}`;

  const scrollDown = () => {
    const el = scrollRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  };

  useEffect(() => {
    if (messages.at(-1)?.status === "pending") stick.current = true;
    scrollDown();
  }, [messages]);

  useEffect(() => {
    if (!scrollRef.current) return;
    const observer = new ResizeObserver(scrollDown);
    observer.observe(scrollRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      dir="rtl"
      className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden bg-[#0c1729]"
    >
      <header className="flex min-h-[76px] shrink-0 items-center gap-3 border-b border-white/[0.06] bg-[#101d32] px-3 sm:px-5">
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت به گفتگوها"
          className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-white/[0.06] hover:text-white"
        >
          <FiArrowRight size={20} />
        </button>

        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-500/25 text-sm font-bold text-sky-100">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={name}
              className="h-full w-full object-cover"
            />
          ) : (
            name.charAt(0)
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-bold text-white">{name}</h2>
          <p className="mt-1 truncate text-xs text-slate-400">
            {!ready ? (
              "در حال اتصال..."
            ) : user?.username ? (
              <bdi>@{user.username}</bdi>
            ) : (
              "متصل"
            )}
          </p>
        </div>
      </header>

      <div
        ref={scrollRef}
        onScroll={(event) => {
          const el = event.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {loading ? (
          <p className="p-8 text-center text-xs text-slate-500">
            در حال دریافت پیام‌ها...
          </p>
        ) : (
          <AdminChatMessages messages={messages} onResend={resend} />
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mx-3 flex items-center justify-between rounded-lg bg-red-400/10 px-3 py-2 text-xs text-red-300"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={retry}
            className="cursor-pointer font-bold"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      <div className="shrink-0">
        <ChatInput compact onSend={send} disabled={!ready} />
      </div>
    </section>
  );
}
