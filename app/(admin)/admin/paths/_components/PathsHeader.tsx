import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";

export default function PathsHeader() {
  return (
    <header className="flex w-full flex-col gap-5 pb-4 sm:gap-6 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl lg:text-3xl">
          مسیرهای یادگیری
        </h1>

        <p className="mt-2 max-w-xl text-xs leading-6 text-muted sm:text-sm sm:leading-7">
          مسیرهای آموزشی را ایجاد کن، دوره‌ها را سازمان‌دهی کن و محتوای آموزشی
          کاربران را مدیریت کن.
        </p>
      </div>

      <Link
        href="/admin/paths/create"
        className="group inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue px-5 text-sm font-semibold text-white shadow-lg shadow-blue/20 transition-all duration-200 hover:bg-sky hover:shadow-sky/20 active:scale-[0.98] sm:w-auto md:min-w-40"
      >
        <Plus className="size-4 transition-transform duration-300 group-hover:rotate-90" />
        ایجاد مسیر جدید
      </Link>
    </header>
  );
}
