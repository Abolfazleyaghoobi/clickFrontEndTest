"use client";

import { FiList, FiPlus } from "react-icons/fi";
import type { Step } from "../../_types/course.types";
import StepCard from "./StepCard";

interface CourseStepsProps {
  steps: Step[];
  openStepId: string | null;
  newStepId: string | null;
  onAdd: () => void;
  onToggle: (id: string) => void;
  onChange: (id: string, patch: Partial<Step>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
}

export default function CourseSteps({
  steps,
  openStepId,
  newStepId,
  onAdd,
  onToggle,
  onChange,
  onDelete,
  onDuplicate,
  onMove,
}: CourseStepsProps) {
  return (
    <section className="rounded-[28px] border border-white/[0.07] bg-white/[0.025] p-5 backdrop-blur-xl sm:p-7">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue/10 text-sky">
            <FiList size={19} />
          </div>

          <div>
            <h2 className="font-semibold text-white">قدم‌های دوره</h2>

            <p className="mt-1 text-xs text-muted">
              {steps.length === 0
                ? "هنوز قدمی اضافه نشده است."
                : `${steps.length} قدم برای این دوره ساخته شده است.`}
            </p>
          </div>
        </div>

        {steps.length > 0 && (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue px-4 text-sm font-medium text-white shadow-[0_8px_24px_rgba(23,105,255,0.18)] transition-all hover:bg-blue/90 active:scale-[0.98]"
          >
            <FiPlus size={17} />
            افزودن قدم
          </button>
        )}
      </div>

      {steps.length === 0 ? (
        <button
          type="button"
          onClick={onAdd}
          className="group w-full rounded-2xl border border-dashed border-white/[0.09] bg-black/10 px-5 py-12 text-center transition hover:border-blue/40 hover:bg-blue/[0.03]"
        >
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-muted transition group-hover:bg-blue/10 group-hover:text-sky">
            <FiPlus size={23} />
          </span>

          <span className="block text-sm font-semibold text-white">
            اولین قدم را اضافه کنید
          </span>

          <span className="mx-auto mt-2 block max-w-sm text-xs leading-6 text-muted">
            هر قدم می‌تواند ویدئو، تحقیق، کنفرانس، پروژه و نکات جداگانه داشته
            باشد.
          </span>
        </button>
      ) : (
        <div className="space-y-3">
          {steps.map((step, index) => (
            <StepCard
              key={step.id}
              step={step}
              index={index}
              total={steps.length}
              isOpen={openStepId === step.id}
              isNew={newStepId === step.id}
              onToggle={() => onToggle(step.id)}
              onChange={(patch) => onChange(step.id, patch)}
              onDelete={() => onDelete(step.id)}
              onDuplicate={() => onDuplicate(step.id)}
              onMove={(direction) => onMove(step.id, direction)}
            />
          ))}

          <button
            type="button"
            onClick={onAdd}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/[0.12] text-sm text-muted transition hover:border-blue/40 hover:bg-blue/[0.03] hover:text-white"
          >
            <FiPlus size={17} />
            افزودن قدم بعدی
          </button>
        </div>
      )}
    </section>
  );
}
