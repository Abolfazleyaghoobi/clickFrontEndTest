"use client";

import Link from "next/link";

import {
  ChevronDown,
  FolderKanban,
  Mic,
  PlayCircle,
  Lock,
  LoaderCircle,
  ArrowLeft,
} from "lucide-react";

import type { CourseStep } from "../_types/course.types";
import { toFa } from "../_utils/course.utils";
import StepDetails from "./StepDetails";

type Props = {
  courseId: string;
  step: CourseStep;
  index: number;
  open: boolean;
  onToggle: () => void;
  onActivate: () => void;
  activated: boolean;
  activating: boolean;
};

export default function StepItem({
  courseId,
  step,
  index,
  open,
  onToggle,
  onActivate,
  activated,
  activating,
}: Props) {
  const panelId = `step-panel-${step.id}`;
  const canStart = step.stepStatus === "active" || activated;

  return (
    <div
      className={`overflow-hidden rounded-2xl border backdrop-blur-xl transition-colors duration-300 ${
        open
          ? "border-sky/[0.2] bg-white/[0.045]"
          : "border-white/[0.07] bg-white/[0.025] hover:border-white/[0.12]"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2 p-3.5 sm:gap-3 sm:p-4">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex min-w-0 flex-1 items-center gap-3 text-start sm:gap-4"
        >
          <span
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-sm font-black transition-colors ${
              open ? "bg-sky text-black" : "bg-blue/10 text-sky"
            }`}
          >
            {toFa(index + 1)}
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold leading-6 sm:text-[15px]">
              {step.title}
            </span>

            <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
              {step.videos.length > 0 && (
                <span className="flex items-center gap-1">
                  <PlayCircle className="size-3.5" />
                  {toFa(step.videos.length)} ویدئو
                </span>
              )}

              {step.conferences.length > 0 && (
                <span className="flex items-center gap-1">
                  <Mic className="size-3.5" />
                  کنفرانس
                </span>
              )}

              {step.projects.length > 0 && (
                <span className="flex items-center gap-1 text-sky">
                  <FolderKanban className="size-3.5" />
                  {toFa(step.projects.length)} پروژه
                </span>
              )}
            </span>
          </span>

          {canStart && (
            <ChevronDown
              className={`size-5 shrink-0 text-white/40 transition-transform duration-500 ease-in-out ${
                open ? "rotate-180 text-sky" : ""
              }`}
            />
          )}
        </button>

        {step.stepStatus !== "active" && !activated && (
          <button
            type="button"
            onClick={onActivate}
            disabled={activating}
            aria-label="فعال‌سازی استپ"
            title="فعال‌سازی استپ"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-white/40 transition-all duration-300 hover:border-sky/30 hover:bg-sky/10 hover:text-sky disabled:cursor-not-allowed"
          >
            {activating ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Lock className="size-4" />
            )}
          </button>
        )}
      </div>

      <div
        id={panelId}
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows] duration-[550ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={`transition-[opacity,transform] duration-500 ease-in-out ${
              open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
            }`}
          >
            <StepDetails step={step} />

            {open && canStart && (
              <div className="border-t border-white/[0.07] p-3.5 sm:p-4">
                <Link
                  href={`/courses/${courseId}/${step.id}`}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky px-4 py-3 text-sm font-black text-black transition-all duration-300 hover:bg-sky/85 hover:shadow-[0_0_25px_rgba(56,189,248,0.15)]"
                >
                  شروع این قدم
                  <ArrowLeft className="size-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
