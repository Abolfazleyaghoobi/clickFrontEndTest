import Link from "next/link";
import { LuLogIn, LuLock } from "react-icons/lu";
import { LOGIN_PATH } from "../_constants/steps";

export default function LoginRequired() {
  return (
    <div className="rounded-3xl border border-border bg-white/[0.015] px-6 py-14 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue/15 text-3xl text-blue"><LuLock /></span>
      <p className="mt-5 text-lg font-bold text-foreground">ابتدا وارد حساب خود شوید</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-7 text-muted">برای خرید استپ باید در سایت لاگین کرده باشید.</p>
      <Link href={LOGIN_PATH} className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-blue px-6 py-3.5 text-sm font-bold text-white transition hover:opacity-90">
        <LuLogIn /> رفتن به صفحه‌ی ورود
      </Link>
    </div>
  );
}
