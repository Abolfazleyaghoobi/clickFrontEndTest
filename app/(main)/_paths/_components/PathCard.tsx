import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

import type { Path } from "../_types/path.types";
import { toFa } from "../../courses/_utils/course.utils";

type Props = {
  path: Path;
  courseCount: number;
};

export default function PathCard({ path, courseCount }: Props) {
  return (
    <Link
      href={`/paths/${path.id}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-white/[0.1] bg-white/[0.06] transition-all duration-300 hover:-translate-y-1 hover:border-sky/30 hover:bg-white/[0.09] hover:shadow-[0_20px_55px_-24px_rgba(56,189,248,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky/50 sm:rounded-2xl"
    >
      <div className="relative mx-2 mt-2 aspect-[16/10] overflow-hidden rounded-lg bg-white/[0.04] sm:mx-3 sm:mt-3 sm:rounded-xl">
        {path.image && (
          <img
            src={path.image}
            alt={path.title}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}

        <div className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-t from-black/35 via-transparent to-transparent sm:rounded-xl" />

        <span className="absolute left-2 top-2 flex size-8 items-center justify-center rounded-lg bg-black/30 text-white/80 ring-1 ring-white/15 backdrop-blur-md transition-all duration-300 group-hover:bg-sky group-hover:text-black sm:left-3 sm:top-3">
          <ArrowLeft className="size-4" aria-hidden />
        </span>
      </div>

      <div className="flex flex-1 flex-col px-3 pb-3 pt-3 sm:px-4 sm:pb-4 sm:pt-4">
        <h3
          dir="rtl"
          className="text-right text-lg font-bold tracking-tight text-white transition-colors group-hover:text-sky sm:text-xl"
        >
          {path.title}
        </h3>

        <p
          dir="rtl"
          className="mt-3 w-full max-w-3xl whitespace-normal break-words text-sm leading-8 text-muted"
        >
          {path.description}
        </p>

        <div className="mt-3 border-t border-white/[0.1] pt-3 sm:mt-4 sm:pt-4">
          <div className="flex min-w-0 items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.045] px-2 py-2 sm:gap-2.5 sm:px-2.5 sm:py-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-sky/[0.12] text-sky sm:size-8">
              <BookOpen className="size-4" aria-hidden />
            </span>

            <div className="min-w-0 leading-tight">
              <strong className="block truncate text-sm font-bold text-white">
                {toFa(courseCount)}
              </strong>
              <span className="text-[10px] text-white/50">دوره آموزشی</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
