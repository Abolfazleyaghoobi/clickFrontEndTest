import { toFa } from "../_utils/course.utils";

type Props = {
  coursesCount: number;
  stepsCount: number;
};

export default function CourseHero({ coursesCount, stepsCount }: Props) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8">
      <div className="min-w-0">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          دوره‌های آموزشی
        </h1>

        <p className="mt-1.5 text-sm text-muted">
          قدم‌به‌قدم یاد بگیر و با پروژه واقعی تمرین کن.
        </p>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-muted">
        <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5">
          <b className="text-white">{toFa(coursesCount)}</b> دوره
        </span>

        <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5">
          <b className="text-white">{toFa(stepsCount)}</b> قدم
        </span>
      </div>
    </header>
  );
}
