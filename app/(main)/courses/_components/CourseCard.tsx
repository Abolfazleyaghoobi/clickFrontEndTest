import Link from "next/link";
import { ArrowLeft, BookOpen, Layers3 } from "lucide-react";

import type { Course } from "../_types/course.types";
import { toFa } from "../_utils/course.utils";

export default function CourseCard({ course }: { course: Course }) {
  const cover = course.images[0];

  return (
    <Link
      href={`/courses/${course.id}`}
      dir="ltr"
      className="group grid grid-cols-[minmax(0,1fr)_42%] overflow-hidden rounded-2xl border border-white/[0.1] bg-white/[0.06] transition-all duration-300 hover:-translate-y-1 hover:border-sky/30 hover:bg-white/[0.09] hover:shadow-[0_20px_55px_-24px_rgba(56,189,248,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky/50 sm:grid-cols-[minmax(0,1fr)_38%]"
    >
      <div dir="rtl" className="flex min-w-0 flex-col p-3 sm:p-5">
        <h2 className="line-clamp-2 text-sm font-bold leading-6 text-white transition-colors group-hover:text-sky sm:text-lg">
          {course.title}
        </h2>

        <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-white/50 sm:mt-1.5 sm:line-clamp-3 sm:text-sm sm:leading-7">
          {course.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2 sm:pt-3">
          <div className="flex min-w-0 items-center gap-1.5 text-[11px] text-white/60 sm:text-xs">
            <Layers3 className="size-4 shrink-0 text-sky/70" aria-hidden />

            <span className="truncate">
              {toFa(course.stepsCount)} قدم آموزشی
            </span>
          </div>

          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-white/70 transition-all group-hover:bg-sky group-hover:text-black sm:size-8">
            <ArrowLeft className="size-4" aria-hidden />
          </span>
        </div>
      </div>

      <div className="p-1.5 sm:p-3">
        <div className="relative h-full min-h-[116px] w-full overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/[0.06] sm:min-h-[200px]">
          {cover ? (
            <img
              src={cover}
              alt={course.title}
              loading="lazy"
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-white/30">
              <BookOpen className="size-8" aria-hidden />
            </div>
          )}

        </div>
      </div>
    </Link>
  );
}
