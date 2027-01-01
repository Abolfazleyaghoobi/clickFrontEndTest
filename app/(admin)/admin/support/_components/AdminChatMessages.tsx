import type { SupportMessage } from "@/app/(main)/support/_types/support.types";

interface Props {
  messages: SupportMessage[];
  onResend: (id: string, text: string) => void;
}

const time = new Intl.DateTimeFormat("fa-IR", { hour: "2-digit", minute: "2-digit" });

// ادمین سمت راست، کاربر سمت چپ
export default function AdminChatMessages({ messages, onResend }: Props) {
  return (
    <div dir="rtl" className="mx-auto flex w-full max-w-4xl flex-col gap-3 px-3 py-5 sm:px-5">
      {messages.map((message) => {
        const mine = message.senderType === "support";

        return (
          <div
            key={message.id}
            className={`flex w-full flex-col gap-1 ${mine ? "items-start" : "items-end"}`}
          >
            <div
              dir="auto"
              className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-[13px] leading-7 sm:max-w-[75%] ${
                mine
                  ? "rounded-br-md bg-gradient-to-br from-blue-500 to-blue-600 text-white"
                  : "rounded-bl-md border border-white/[0.055] bg-[#17243a] text-slate-100"
              }`}
            >
              {message.text}
            </div>

            {message.status === "failed" ? (
              <button
                type="button"
                onClick={() => onResend(message.id, message.text)}
                className="cursor-pointer px-1 text-[11px] text-red-400"
              >
                ارسال نشد. تلاش مجدد
              </button>
            ) : (
              <span className="px-1 text-[10px] text-slate-500">
                {message.status === "pending"
                  ? "در حال ارسال..."
                  : time.format(new Date(message.createdAt))}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
