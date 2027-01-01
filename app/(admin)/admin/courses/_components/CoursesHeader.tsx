import Link from "next/link";
import { FiBookOpen, FiPlus } from "react-icons/fi";

export default function CoursesHeader() {
  return (
    <header className="mb-8">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-sky backdrop-blur-xl">
              <FiBookOpen size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight">دوره‌ها</h1>

              <p className="mt-1 text-sm text-muted">
                مدیریت دوره‌ها و محتوای آموزشی
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/admin/courses/create"
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-blue px-5 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(23,105,255,0.2)] transition-all duration-200 hover:bg-sky hover:shadow-[0_10px_35px_rgba(56,189,248,0.2)] active:scale-[0.97]"
        >
          <FiPlus size={18} />
          ایجاد دوره
        </Link>
      </div>
    </header>
  );
}
