"use client";

import { useState, type ComponentType } from "react";
import { FolderKanban, Lightbulb, Mic, ShieldAlert } from "lucide-react";
import type { CourseStep } from "../_types/course.types";
import { toFa } from "../_utils/course.utils";

type TabKey = "researches" | "conferences" | "projects" | "notes";

type Tab = {
  key: TabKey;
  label: string;
  icon: ComponentType<{ className?: string }>;
  count?: number;
};

const rowClass =
  "flex min-w-0 items-center gap-3 rounded-xl border border-white/[0.05] bg-black/20 p-3";

type Props = {
  step: CourseStep;
  stepIndex: number;
};

export default function LearnResources({ step, stepIndex }: Props) {
  const tabs: Tab[] = [
    step.researches.length > 0 && {
      key: "researches",
      label: "تحقیق",
      icon: Lightbulb,
      count: step.researches.length,
    },
    step.conferences.length > 0 && {
      key: "conferences",
      label: "کنفرانس",
      icon: Mic,
      count: step.conferences.length,
    },
    step.projects.length > 0 && {
      key: "projects",
      label: "پروژه",
      icon: FolderKanban,
      count: step.projects.length,
    },
    step.notes.length > 0 && {
      key: "notes",
      label: "توجه و قوانین",
      icon: ShieldAlert,
    },
  ].filter(Boolean) as Tab[];

  const [active, setActive] = useState<TabKey | undefined>(tabs[0]?.key);

  if (tabs.length === 0) return null;

  // اگه تب انتخاب‌شده توی این قدم وجود نداشت، اولین تب رو نشون بده
  const current = tabs.some((tab) => tab.key === active) ? active : tabs[0].key;

  return (
    <section className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky/10 text-sm font-black text-sky">
          {toFa(stepIndex + 1)}
        </span>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold sm:text-base">
            {step.title}
          </h3>
          <p className="text-[11px] text-muted">
            تحقیق، کنفرانس و پروژه این قدم
          </p>
        </div>
      </div>

      <div
        role="tablist"
        className="flex flex-wrap gap-1.5 rounded-2xl bg-black/25 p-1.5"
      >
        {tabs.map(({ key, label, icon: Icon, count }) => {
          const isActive = current === key;

          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(key)}
              className={`flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium transition ${
                isActive
                  ? "bg-sky/15 text-sky"
                  : "text-muted hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <Icon className="size-3.5" />
              {label}

              {count !== undefined && (
                <span
                  className={`rounded-md px-1.5 text-[10px] ${
                    isActive ? "bg-sky/20" : "bg-white/[0.06]"
                  }`}
                >
                  {toFa(count)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        {current === "researches" && (
          <div className="space-y-2">
            <p className="mb-1 text-xs text-muted">
              این موارد را خودت جستجو کن و یاد بگیر.
            </p>

            {step.researches.map((item) => (
              <div key={item.id} className={rowClass}>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-400/10 text-amber-300">
                  <Lightbulb className="size-4" />
                </span>

                <span className="min-w-0 flex-1 text-xs leading-6 text-white/85 sm:text-sm">
                  {item.title}
                </span>

                <span className="shrink-0 rounded-md bg-amber-400/10 px-2 py-0.5 text-[10px] text-amber-300">
                  خودآموز
                </span>
              </div>
            ))}
          </div>
        )}

        {current === "conferences" && (
          <div>
            <p className="mb-3 text-xs text-muted">
              این موضوعات را باید در جلسه کنفرانس به منتور ارائه بدهی.
            </p>

            <div className="grid gap-2 sm:grid-cols-2">
              {step.conferences.map((item, i) => (
                <div key={item.id} className={rowClass}>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-sky/10 text-[11px] font-bold text-sky">
                    {toFa(i + 1)}
                  </span>

                  <span className="min-w-0 flex-1 text-xs leading-6 text-white/85">
                    {item.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {current === "projects" && (
          <div className="space-y-2.5">
            {step.projects.map((item, i) => (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-2xl border border-sky/15 bg-sky/[0.04] p-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky/15 text-sky">
                  <FolderKanban className="size-5" />
                </span>

                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-sky">
                    پروژه {toFa(i + 1)}
                  </p>

                  <p className="mt-1 text-sm leading-7 text-white/90">
                    {item.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {current === "notes" && (
          <ul className="space-y-2.5 rounded-2xl border border-amber-400/15 bg-amber-400/[0.05] p-4">
            {step.notes.map((line) => (
              <li
                key={line}
                className="flex items-start gap-2.5 text-xs leading-7 text-amber-100/85 sm:text-sm"
              >
                <ShieldAlert className="mt-2 size-3.5 shrink-0 text-amber-300" />
                {line}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
