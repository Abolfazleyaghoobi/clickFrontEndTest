"use client";

import { useEffect, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiArrowDown,
  FiArrowUp,
  FiCheck,
  FiChevronDown,
  FiCopy,
  FiPlus,
  FiTrash2,
} from "react-icons/fi";
import { TABS, inputClass } from "../../_constants/course.constants";
import { tabCount } from "../../_utils/course.utils";
import type { Step, TabKey } from "../../_types/course.types";
import { TextListEditor, VideoListEditor } from "./StepEditors";

interface StepCardProps {
  step: Step;
  index: number;
  total: number;
  isOpen: boolean;
  isNew: boolean;
  onToggle: () => void;
  onChange: (patch: Partial<Step>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMove: (direction: -1 | 1) => void;
}

export default function StepCard({
  step,
  index,
  total,
  isOpen,
  isNew,
  onToggle,
  onChange,
  onDelete,
  onDuplicate,
  onMove,
}: StepCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<TabKey>("videos");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isNew) return;

    const timer = setTimeout(() => {
      cardRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      titleRef.current?.focus({
        preventScroll: true,
      });
    }, 60);

    return () => clearTimeout(timer);
  }, [isNew]);

  useEffect(() => {
    if (!confirmDelete) return;

    const timer = setTimeout(() => setConfirmDelete(false), 3000);

    return () => clearTimeout(timer);
  }, [confirmDelete]);

  const activeTab = TABS.find((item) => item.key === tab)!;

  const iconButton =
    "flex h-9 w-9 items-center justify-center rounded-xl text-muted transition hover:bg-white/[0.06] hover:text-white disabled:pointer-events-none disabled:opacity-30";

  return (
    <div
      ref={cardRef}
      className={`scroll-mt-24 overflow-hidden rounded-2xl border transition-colors ${
        isOpen
          ? "border-blue/30 bg-blue/[0.03]"
          : "border-white/[0.07] bg-black/15 hover:border-white/[0.12]"
      }`}
    >
      <div className="flex items-center gap-2 p-3 sm:p-4">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          className="flex min-w-0 flex-1 items-center gap-4 text-right"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue/10 text-sm font-bold text-sky">
            {String(index + 1).padStart(2, "0")}
          </span>

          <span className="min-w-0 flex-1">
            <span
              className={`block truncate text-sm font-semibold ${
                step.title.trim() ? "text-white" : "text-amber-300"
              }`}
            >
              {step.title.trim() || "قدم بدون عنوان"}
            </span>

            <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
              <span>{step.videos.length} ویدئو</span>
              <span>{step.researches.length} تحقیق</span>
              <span>{step.conferences.length} مورد کنفرانس</span>

              {step.project.trim() && (
                <span className="text-emerald-300">پروژه دارد</span>
              )}

              {step.notes.trim() && (
                <span className="text-red-300">توجه دارد</span>
              )}
            </span>
          </span>

          <FiChevronDown
            size={18}
            className={`shrink-0 text-muted transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            aria-label="انتقال به بالا"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            className={iconButton}
          >
            <FiArrowUp size={16} />
          </button>

          <button
            type="button"
            aria-label="انتقال به پایین"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            className={iconButton}
          >
            <FiArrowDown size={16} />
          </button>

          <button
            type="button"
            aria-label="کپی قدم"
            onClick={onDuplicate}
            className={`${iconButton} hidden sm:flex`}
          >
            <FiCopy size={15} />
          </button>

          {confirmDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="h-9 rounded-xl bg-red-500/15 px-3 text-xs font-medium text-red-300 transition hover:bg-red-500/25"
            >
              حذف شود؟
            </button>
          ) : (
            <button
              type="button"
              aria-label="حذف قدم"
              onClick={() => setConfirmDelete(true)}
              className={`${iconButton} hover:!bg-red-500/10 hover:!text-red-400`}
            >
              <FiTrash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="border-t border-white/[0.06] p-4 sm:p-6">
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <label className="mb-2.5 block text-sm font-medium text-white">
                عنوان قدم
              </label>

              <input
                ref={titleRef}
                value={step.title}
                onChange={(e) =>
                  onChange({
                    title: e.target.value,
                  })
                }
                placeholder="مثلاً: معرفی برنامه‌نویسی و محیط"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2.5 block text-sm font-medium text-white">
                توضیح قدم
              </label>

              <input
                value={step.description}
                onChange={(e) =>
                  onChange({
                    description: e.target.value,
                  })
                }
                placeholder="توضیح کوتاه درباره این قدم..."
                className={inputClass}
              />
            </div>
          </div>

          <div
            role="tablist"
            className="mt-7 flex gap-1 overflow-x-auto rounded-2xl border border-white/[0.06] bg-black/20 p-1"
          >
            {TABS.map((item) => {
              const count = tabCount(step, item.key);
              const selected = tab === item.key;
              const Icon = item.icon;

              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTab(item.key)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium transition ${
                    selected
                      ? "bg-white/[0.08] text-white"
                      : "text-muted hover:bg-white/[0.03] hover:text-white"
                  }`}
                >
                  <Icon size={15} />
                  {item.label}

                  {count > 0 && (
                    <span
                      className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] ${item.tone}`}
                    >
                      {item.key === "project" || item.key === "notes"
                        ? "✓"
                        : count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" className="mt-4">
            <p className="mb-4 text-[11px] text-muted">
              {activeTab.key === "videos" &&
                "ویدئوهای آموزشی این قدم را اضافه کنید."}

              {activeTab.key === "research" &&
                "موضوعاتی که دانشجو باید درباره‌شان تحقیق کند."}

              {activeTab.key === "conference" &&
                "مواردی که دانشجو باید در کنفرانس ارائه کند."}

              {activeTab.key === "project" &&
                "پروژه‌ای که برای این قدم باید انجام شود."}

              {activeTab.key === "notes" &&
                "نکات مهم و قوانین این قدم برای دانشجو."}
            </p>

            {tab === "videos" && (
              <VideoListEditor
                videos={step.videos}
                onChange={(videos) => onChange({ videos })}
              />
            )}

            {tab === "research" && (
              <TextListEditor
                items={step.researches}
                onChange={(researches) => onChange({ researches })}
                placeholder="موضوع تحقیق را بنویسید..."
                addLabel="افزودن تحقیق"
              />
            )}

            {tab === "conference" && (
              <TextListEditor
                items={step.conferences}
                onChange={(conferences) => onChange({ conferences })}
                placeholder="مثلاً: تگ input با type=date"
                addLabel="افزودن مورد کنفرانس"
              />
            )}

            {tab === "project" && (
              <textarea
                value={step.project}
                onChange={(e) =>
                  onChange({
                    project: e.target.value,
                  })
                }
                rows={7}
                placeholder="توضیحات کامل پروژه را بنویسید..."
                className="w-full resize-y rounded-xl border border-white/[0.07] bg-black/20 p-3 text-xs leading-6 text-white outline-none placeholder:text-muted/60 focus:border-blue/50"
              />
            )}

            {tab === "notes" && (
              <textarea
                value={step.notes}
                onChange={(e) =>
                  onChange({
                    notes: e.target.value,
                  })
                }
                rows={7}
                placeholder={
                  "مثلاً:\nتا زمانی که پروژه انجام نشود، وارد قدم بعدی نمی‌شوید.\nقبل از کنفرانس حتماً نوت‌برداری کنید."
                }
                className="w-full resize-y rounded-xl border border-white/[0.07] bg-black/20 p-3 text-xs leading-7 text-white outline-none placeholder:text-muted/60 focus:border-blue/50"
              />
            )}
          </div>

          <div className="mt-6 flex justify-end border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={onToggle}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/[0.07] px-4 text-xs text-muted transition hover:bg-white/[0.04] hover:text-white"
            >
              <FiCheck size={15} />
              بستن قدم
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
