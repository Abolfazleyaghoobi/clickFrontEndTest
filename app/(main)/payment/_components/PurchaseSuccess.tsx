import Link from "next/link";
import { LuBell, LuCircleCheck, LuRotateCcw } from "react-icons/lu";

export default function PurchaseSuccess({ onReset }: { onReset: () => void }) {
  return (
    <div
      role="status"
      className="relative overflow-hidden rounded-3xl border border-blue/30 bg-blue/10 px-6 py-12 text-center"
    >
      <LuCircleCheck
        className="relative mx-auto text-6xl text-emerald-400"
        aria-hidden
      />

      <p className="relative mt-4 text-lg font-bold text-foreground">
        پرداخت شما ثبت شد
      </p>

      <p className="relative mx-auto mt-2 max-w-sm text-sm leading-7 text-muted">
        از خریدتان سپاسگزاریم. لطفاً تا ۱۲ ساعت صبر کنید؛ نتیجه‌ی بررسی از طریق
        نوتیفیکیشن سایت به شما اطلاع داده می‌شود.
      </p>

      <div className="relative mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/notifications"
          className="flex items-center justify-center gap-2 rounded-2xl bg-blue px-6 py-3.5 text-sm font-bold text-white transition hover:opacity-90"
        >
          <LuBell /> نوتیفیکیشن‌ها
        </Link>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center justify-center gap-2 rounded-2xl border border-border px-6 py-3.5 text-sm font-semibold text-foreground"
        >
          <LuRotateCcw /> خرید جدید
        </button>
      </div>
    </div>
  );
}
