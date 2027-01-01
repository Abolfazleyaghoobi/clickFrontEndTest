import { WELCOME_TEXT } from "../_constants/support.constants";
import type { SupportMessage } from "../_types/support.types";

interface ChatMessagesProps {
  messages: SupportMessage[];
  onRetry?: (message: SupportMessage) => void;
}

const timeFormat = new Intl.DateTimeFormat("fa-IR", {
  hour: "2-digit",
  minute: "2-digit",
});

const BUBBLE =
  "max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-[13px] leading-7 shadow-sm sm:max-w-[75%]";
const SUPPORT_BUBBLE =
  "rounded-bl-md border border-white/[0.055] bg-[#17243a] text-slate-100";
const USER_BUBBLE =
  "rounded-br-md bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-blue-500/10";

export default function ChatMessages({ messages, onRetry }: ChatMessagesProps) {
  return (
    <div className="mx-auto flex w-full min-w-0 max-w-4xl flex-1 flex-col gap-3 px-3 py-5 sm:px-5">
      <div className="flex w-full justify-end">
        <div className={`${BUBBLE} ${SUPPORT_BUBBLE}`}>{WELCOME_TEXT}</div>
      </div>

      {messages.map((message) => {
        const isUser = message.senderType === "user";

        return (
          <div
            key={message.id}
            className={`flex w-full flex-col gap-1 ${isUser ? "items-start" : "items-end"}`}
          >
            <div className={`${BUBBLE} ${isUser ? USER_BUBBLE : SUPPORT_BUBBLE}`}>
              {message.text}
            </div>

            {message.status === "failed" ? (
              <button
                type="button"
                onClick={() => onRetry?.(message)}
                className="cursor-pointer px-1 text-[11px] text-red-400"
              >
                {message.error ?? "ارسال نشد"}. تلاش مجدد
              </button>
            ) : (
              <span className="px-1 text-[10px] text-muted">
                {message.status === "pending"
                  ? "در حال ارسال..."
                  : timeFormat.format(new Date(message.createdAt))}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
