"use client";

import { FiAlertCircle, FiLoader } from "react-icons/fi";
import type { SupportConversation } from "../_types/admin-support.types";
import type { SupportMessage } from "@/app/(main)/support/_types/support.types";
import ChatMessages from "@/app/(main)/support/_components/ChatMessages";
import ChatInput from "@/app/(main)/support/_components/ChatInput";
import ConversationHeader from "./ConversationHeader";

interface Props {
  conversation: SupportConversation;
  messages: SupportMessage[];
  loading: boolean;
  sending: boolean;
  error: string | null;
  onSend: (text: string) => void;
  onBack: () => void;
}

export default function ConversationView({
  conversation,
  messages,
  loading,
  sending,
  error,
  onSend,
  onBack,
}: Props) {
  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#06152d]">
      <ConversationHeader
        conversation={conversation}
        onBack={onBack}
      />

      <div
        className="relative flex min-h-0 flex-1 flex-col overflow-y-auto"
        style={{
          backgroundImage:
            "radial-gradient(rgba(56,189,248,0.035) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        {loading ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3">
            <FiLoader className="animate-spin text-sky-400" size={25} />
            <p className="text-xs text-slate-500">
              در حال دریافت پیام‌ها...
            </p>
          </div>
        ) : (
          <ChatMessages messages={messages} />
        )}
      </div>

      {error && (
        <div className="mx-3 mb-2 flex items-center gap-2 rounded-lg border border-red-400/15 bg-red-400/[0.06] px-3 py-2 text-xs text-red-300">
          <FiAlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      <div className="relative shrink-0 border-t border-white/[0.06]">
        {sending && (
          <div className="absolute -top-7 right-5 flex items-center gap-2 text-[10px] text-sky-300">
            <FiLoader className="animate-spin" size={12} />
            در حال ارسال پیام...
          </div>
        )}

        <div className={sending ? "pointer-events-none opacity-60" : ""}>
          <ChatInput onSend={onSend} />
        </div>
      </div>
    </section>
  );
}
