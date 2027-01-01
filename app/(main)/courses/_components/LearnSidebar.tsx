
"use client";

import { useState } from "react";
import { Check, ChevronDown, Circle, FolderKanban, Play } from "lucide-react";
import type { Course } from "../_types/course.types";
import { toFa } from "../_utils/course.utils";

export type LearnSelection = {
  stepId: string;
  /** null یعنی فقط منابع قدم (بدون ویدئو) */
  videoId: string | null;
};

type Props = {
  course: Course;
  selection: LearnSelection | null;
  completed: string[];
  onSelect: (stepId: string, videoId: string | null) => void;
};

export default function LearnSidebar({
  course,
  selection,
  completed,
  onSelect,
}: Props) {
  const activeStepId = selection?.stepId;
  const [openIds, setOpenIds] = useState<string[]>([]);

  // قدم فعال همیشه باز می‌ماند.
  const isStepOpen = (id: string) =>
    id === activeStepId || openIds.includes(id);

  const toggle = (id: string) =>
    setOpenIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );

  const totalVideos = course.steps.reduce(
    (sum, step) => sum + step.videos.length,
    0,
  );

  return (
    <aside className="lg:sticky lg:top-24">
      <div className="rounded-3xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl lg:flex lg:max-h-[calc(100dvh-7rem)] lg:flex-col">
        <div className="border-b border-white/[0.06] p-4 sm:p-5">
          <h2 className="text-base font-black">محتوای دوره</h2>

          <p className="mt-1 text-xs text-muted">
            {toFa(course.steps.length)} قدم • {toFa(totalVideos)} ویدئو
          </p>
        </div>

        <div className="space-y-2 p-3 lg:overflow-y-auto">
          {course.steps.map((step, stepIndex) => {
            const isOpen = isStepOpen(step.id);
            const isCurrentStep = selection?.stepId === step.id;

            const doneCount = step.videos.filter((video) =>
              completed.includes(video.id),
            ).length;

            const stepDone =
              step.videos.length > 0 && doneCount === step.videos.length;

            const hasResources =
              step.researches.length +
                step.conferences.length +
                step.projects.length +
                step.notes.length >
              0;

            const panelId = `learn-step-${step.id}`;

            return (
              <div
                key={step.id}
                className={`overflow-hidden rounded-2xl border transition-colors ${
                  isCurrentStep
                    ? "border-sky/25 bg-sky/[0.05]"
                    : "border-white/[0.06] bg-black/20"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggle(step.id)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex w-full items-center gap-3 p-3 text-start"
                >
                  <span
                    className={`flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                      stepDone
                        ? "bg-emerald-400/15 text-emerald-300"
                        : isCurrentStep
                          ? "bg-sky text-black"
                          : "bg-blue/10 text-sky"
                    }`}
                  >
                    {stepDone ? (
                      <Check className="size-4" strokeWidth={3} />
                    ) : (
                      toFa(stepIndex + 1)
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold leading-6">
                      {step.title}
                    </span>

                    <span className="block text-[11px] text-muted">
                      {step.videos.length > 0
                        ? `${toFa(doneCount)} از ${toFa(step.videos.length)} ویدئو`
                        : "فقط منابع"}
                    </span>
                  </span>

                  <ChevronDown
                    className={`size-4 shrink-0 text-white/40 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  id={panelId}
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div
                    className={`min-h-0 overflow-hidden ${
                      isOpen
                        ? "visible [transition:visibility_0s]"
                        : "invisible [transition:visibility_0s_linear_0.3s]"
                    }`}
                  >
                    <ul className="space-y-1 px-2 pb-2">
                      {step.videos.map((video, i) => {
                        const isActive = selection?.videoId === video.id;
                        const isDone = completed.includes(video.id);

                        return (
                          <li key={video.id}>
                            <button
                              type="button"
                              onClick={() => onSelect(step.id, video.id)}
                              aria-current={isActive ? "true" : undefined}
                              className={`flex w-full items-start gap-3 rounded-xl p-2.5 text-start text-xs leading-6 transition ${
                                isActive
                                  ? "bg-sky/15 text-white"
                                  : "text-white/70 hover:bg-white/[0.05] hover:text-white"
                              }`}
                            >
                              <span className="mt-0.5 shrink-0">
                                {isActive ? (
                                  <span className="flex size-5 items-center justify-center rounded-full bg-sky text-black">
                                    <Play className="size-3 fill-current" />
                                  </span>
                                ) : isDone ? (
                                  <span className="flex size-5 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300">
                                    <Check className="size-3" strokeWidth={3} />
                                  </span>
                                ) : (
                                  <Circle className="size-5 text-white/20" />
                                )}
                              </span>

                              <span className="min-w-0 flex-1">
                                <span className="text-muted">
                                  {toFa(i + 1)}.{" "}
                                </span>
                                {video.title}
                              </span>
                            </button>
                          </li>
                        );
                      })}

                      {hasResources && (
                        <li>
                          <button
                            type="button"
                            onClick={() => onSelect(step.id, null)}
                            aria-current={
                              isCurrentStep && selection?.videoId === null
                                ? "true"
                                : undefined
                            }
                            className={`flex w-full items-center gap-3 rounded-xl border border-dashed p-2.5 text-start text-xs transition ${
                              isCurrentStep && selection?.videoId === null
                                ? "border-sky/40 bg-sky/10 text-sky"
                                : "border-white/10 text-muted hover:border-white/20 hover:text-white"
                            }`}
                          >
                            <FolderKanban className="size-4 shrink-0" />
                            تحقیق، کنفرانس، پروژه و قوانین
                          </button>
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
