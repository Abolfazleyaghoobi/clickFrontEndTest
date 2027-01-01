import { FiMessageSquare } from "react-icons/fi";

export default function SupportEmptyState() {
  return (
    <div className="flex h-full min-h-[350px] flex-col items-center justify-center px-6 text-center">
      <div className="relative mb-6 flex size-24 items-center justify-center rounded-[28px] border border-sky-400/10 bg-sky-400/[0.055] text-sky-300">
        <div className="absolute inset-2 rounded-[22px] border border-sky-400/[0.07]" />
        <FiMessageSquare size={36} strokeWidth={1.3} />
      </div>

      <h2 className="text-base font-bold text-white">
        به مرکز پشتیبانی خوش آمدید
      </h2>

      <p className="mt-2 max-w-[280px] text-xs leading-7 text-slate-500">
        برای مشاهده پیام‌ها و پاسخ‌دادن به کاربران، یک گفتگو را از فهرست انتخاب کنید.
      </p>

      <div className="mt-6 flex items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.025] px-4 py-2">
        <span className="size-1.5 rounded-full bg-sky-400" />
        <span className="text-[10px] text-slate-400">
          پشتیبانی Click University
        </span>
      </div>
    </div>
  );
}
