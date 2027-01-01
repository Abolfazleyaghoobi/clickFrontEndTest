import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import type { Course } from "../_types/course.types";
import { toFa } from "../_utils/course.utils";

type Props = {
  course: Course;
  done: number;
  total: number;
};

function ProgressRing({ percent }: { percent: number }) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="relative size-14 shrink-0 sm:size-[68px]">
      <svg viewBox="0 0 52 52" className="size-full -rotate-90">
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          strokeWidth="4"
          className="stroke-white/10"
        />

        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - percent / 100)}
          className="stroke-sky transition-all duration-700"
        />
      </svg>

      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-black sm:text-sm">
        {toFa(percent)}٪
      </span>
    </div>
  );
}

export default function LearnHeader({ course, done, total }: Props) {
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <header className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-blue/15 via-white/[0.02] to-sky/10 p-4 sm:p-6">
      <div className="pointer-events-none absolute -left-12 -top-16 size-56 rounded-full bg-sky/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 right-16 size-48 rounded-full bg-blue/25 blur-3xl" />

      <div className="relative flex items-center gap-3 sm:gap-5">
        <Link
          href={`/courses/${course.id}`}
          aria-label="بازگشت به صفحه دوره"
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-black/25 text-white/80 backdrop-blur-md transition hover:bg-white/10 hover:text-white active:scale-95"
        >
          <ArrowRight className="size-5" />
        </Link>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-black sm:text-2xl">
            {course.title}
          </h1>

          <p className="mt-0.5 text-xs text-muted">
            {percent === 100 ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                <Trophy className="size-3.5" />
                همه ویدئوها را تمام کردی!
              </span>
            ) : (
              <>
                {toFa(done)} از {toFa(total)} ویدئو انجام شده
              </>
            )}
          </p>
        </div>

        <ProgressRing percent={percent} />
      </div>
    </header>
  );
}
