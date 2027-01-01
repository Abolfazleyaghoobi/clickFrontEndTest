"use client";

import type { Course } from "../_types/course.types";
// مسیر را با پروژه خودت تطبیق بده
import { getVideoSource, toFa } from "../_utils/course.utils";

type Step = Course["steps"][number];
type Video = Step["videos"][number];

type Props = {
  step: Step;
  stepIndex: number;
  video: Video | null;
  lessonNumber: number | null;
  totalLessons: number;
  done: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToggleDone: () => void;
};

export default function LearnPlayer({
  step,
  stepIndex,
  video,
  lessonNumber,
  totalLessons,
  done,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onToggleDone,
}: Props) {
  const source = video ? getVideoSource(video.url) : null;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-5 sm:p-8">
      {/* Glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-violet-500/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-emerald-500/15 blur-3xl"
      />

      <div className="relative">
        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold sm:text-xs">
          <span className="rounded-full bg-white/10 px-3 py-1">
            قدم {toFa(stepIndex + 1)}
          </span>

          {lessonNumber && (
            <span className="rounded-full bg-white/10 px-3 py-1">
              درس {toFa(lessonNumber)} از {toFa(totalLessons)}
            </span>
          )}

          {done && (
            <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-emerald-300">
              ✓ انجام شد
            </span>
          )}
        </div>

        <p className="mt-5 text-xs text-muted sm:text-sm">{step.title}</p>

        <h2 className="mt-1.5 text-xl font-black leading-snug sm:text-3xl">
          {video ? video.title : "درسی برای نمایش وجود ندارد"}
        </h2>

        {video ? (
          <>
            {/* Watch button */}
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-white px-6 text-sm font-black text-black transition hover:bg-white/90 active:scale-[0.98] sm:inline-flex sm:w-auto sm:min-w-64"
            >
              تماشا در {source}
              <span aria-hidden>↗</span>
            </a>

            {/* Actions */}
            <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <button
                type="button"
                onClick={onPrev}
                disabled={!hasPrev}
                className="h-11 rounded-xl border border-white/10 px-4 text-sm font-bold transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
              >
                → قبلی
              </button>

              <button
                type="button"
                onClick={onToggleDone}
                aria-pressed={done}
                className={`h-11 rounded-xl px-4 text-sm font-bold transition active:scale-95 ${
                  done
                    ? "bg-emerald-400 text-black"
                    : "border border-white/10 hover:bg-white/5"
                }`}
              >
                {done ? "✓ انجام شد" : "علامت انجام"}
              </button>

              <button
                type="button"
                onClick={onNext}
                disabled={!hasNext}
                className="h-11 rounded-xl border border-white/10 px-4 text-sm font-bold transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
              >
                بعدی ←
              </button>
            </div>
          </>
        ) : (
          <p className="mt-4 text-sm text-muted">یک درس از لیست انتخاب کن.</p>
        )}
      </div>
    </section>
  );
}
