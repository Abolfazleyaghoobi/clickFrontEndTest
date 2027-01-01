"use client";

import Link from "next/link";
import { FiAlertCircle, FiCheck } from "react-icons/fi";

interface CreateCourseSummaryProps {
  canSubmit: boolean;
  problems: string[];
  stepsCount: number;
  isPublished: boolean;
}

export default function CreateCourseSummary({
  canSubmit,
  problems,
  stepsCount,
  isPublished,
}: CreateCourseSummaryProps) {
  return (
    <section className="sticky bottom-4 z-20 rounded-[28px] border border-blue/20 bg-[#0b1220]/80 p-5 backdrop-blur-xl sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-white">
            {canSubmit ? "دوره آماده ساخت است" : "برای ساخت دوره:"}
          </h2>

          {canSubmit ? (
            <p className="mt-1.5 text-xs leading-6 text-muted">
              {stepsCount > 0
                ? `${stepsCount} قدم برای این دوره ساخته شده است.`
                : "هنوز قدمی اضافه نشده؛ بعداً هم می‌توانید اضافه کنید."}
            </p>
          ) : (
            <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-amber-300">
              {problems.map((problem) => (
                <li key={problem} className="flex items-center gap-1.5">
                  <FiAlertCircle size={12} />
                  {problem}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Link
            href="/admin/courses"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-white/[0.07] px-5 text-sm text-muted transition hover:bg-white/[0.04] hover:text-white"
          >
            انصراف
          </Link>

          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue px-6 text-sm font-medium text-white shadow-[0_8px_24px_rgba(23,105,255,0.18)] transition hover:bg-blue/90 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40"
          >
            <FiCheck size={17} />
            {isPublished ? "ساخت و انتشار دوره" : "ساخت دوره"}
          </button>
        </div>
      </div>
    </section>
  );
}
