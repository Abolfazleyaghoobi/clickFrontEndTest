"use client";

import { useEffect, useState } from "react";
import { FiCheck, FiChevronDown, FiSliders, FiX } from "react-icons/fi";

import { SORT_OPTIONS } from "../_constants/course.constants";
import type { CourseSort } from "../_types/course.types";

type Props = {
  sort: CourseSort;
  onSortChange: (value: CourseSort) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
};

export default function CourseFilters({
  sort,
  onSortChange,
  onReset,
  hasActiveFilters,
}: Props) {
  const [open, setOpen] = useState(false);

  const activeSort = SORT_OPTIONS.find((option) => option.value === sort);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    const isMobile = window.matchMedia("(max-width: 639px)").matches;
    const previousOverflow = document.body.style.overflow;

    if (isMobile) {
      document.body.style.overflow = "hidden";
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleReset = () => {
    onReset();
    setOpen(false);
  };

  return (
    <div className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex h-11 w-full items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 text-xs text-white transition hover:border-white/[0.15] hover:bg-white/[0.05] active:scale-[0.99] sm:w-auto sm:min-w-52"
      >
        <span className="flex items-center gap-2">
          <FiSliders className="size-4 text-sky" />
          <span>مرتب‌سازی</span>
        </span>

        <span className="flex min-w-0 items-center gap-2 text-white/40">
          {hasActiveFilters && activeSort && (
            <span className="max-w-24 truncate">{activeSort.label}</span>
          )}

          <FiChevronDown
            className={`size-4 shrink-0 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {/* Desktop Dropdown */}
      <div
        className={`absolute left-0 top-full z-50 mt-2 hidden w-[320px] origin-top-left rounded-2xl border border-white/[0.08] bg-[#0b0f18] p-4 shadow-[0_25px_70px_rgba(0,0,0,0.5)] transition-all duration-200 sm:block ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-2 scale-[0.98] opacity-0"
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">مرتب‌سازی</h3>

            <p className="mt-1 text-[10px] text-muted">
              دوره موردنظرت رو پیدا کن
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="بستن"
            className="flex size-8 items-center justify-center rounded-lg bg-white/[0.05] text-white/40 transition hover:bg-white/[0.08] hover:text-white"
          >
            <FiX className="size-3.5" />
          </button>
        </div>

        <div className="space-y-2">
          {SORT_OPTIONS.map((option) => {
            const active = sort === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onSortChange(option.value as CourseSort)}
                className={`flex h-10 w-full items-center justify-between rounded-lg border px-3 text-[11px] transition ${
                  active
                    ? "border-sky/40 bg-sky/10 text-sky"
                    : "border-white/[0.07] bg-white/[0.025] text-white/60 hover:border-white/[0.14] hover:text-white"
                }`}
              >
                <span>{option.label}</span>

                {active && <FiCheck className="size-3.5" />}
              </button>
            );
          })}
        </div>

        <div className="mt-4 space-y-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="flex h-10 w-full items-center justify-center rounded-lg border border-red-400/20 bg-red-400/[0.06] text-[11px] font-medium text-red-300 transition hover:bg-red-400/[0.1] active:scale-[0.99]"
            >
              بازنشانی مرتب‌سازی
            </button>
          )}

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="h-10 w-full rounded-lg bg-sky text-[11px] font-bold text-black transition hover:bg-sky/90 active:scale-[0.99]"
          >
            تأیید
          </button>
        </div>
      </div>

      {/* Mobile Bottom Sheet */}
      <div
        aria-hidden={!open}
        className={`fixed inset-0 z-[100] transition-opacity duration-300 sm:hidden ${
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <button
          type="button"
          aria-label="بستن مرتب‌سازی"
          onClick={() => setOpen(false)}
          className="absolute inset-0 cursor-default bg-black/65 backdrop-blur-[2px]"
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-label="مرتب‌سازی"
          className={`absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-[28px] border-t border-white/[0.08] bg-[#0b0f18] px-4 pb-6 pt-4 shadow-[0_-20px_80px_rgba(0,0,0,0.5)] transition-transform duration-300 ${
            open ? "translate-y-0" : "translate-y-full"
          }`}
        >
          <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-white/15" />

          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">مرتب‌سازی</h2>

              <p className="mt-1 text-[11px] text-muted">
                دوره موردنظرت رو راحت‌تر پیدا کن
              </p>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="بستن"
              className="flex size-9 items-center justify-center rounded-xl bg-white/[0.05] text-white/50 transition hover:bg-white/[0.08] hover:text-white"
            >
              <FiX className="size-4" />
            </button>
          </div>

          <div className="space-y-2">
            {SORT_OPTIONS.map((option) => {
              const active = sort === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onSortChange(option.value as CourseSort)}
                  className={`flex h-11 w-full items-center justify-between rounded-xl border px-3.5 text-xs transition ${
                    active
                      ? "border-sky/40 bg-sky/10 text-sky"
                      : "border-white/[0.07] bg-white/[0.025] text-white/65"
                  }`}
                >
                  <span>{option.label}</span>

                  {active && <FiCheck className="size-4" />}
                </button>
              );
            })}
          </div>

          <div className="mt-6 space-y-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="flex h-11 w-full items-center justify-center rounded-xl border border-red-400/20 bg-red-400/[0.06] text-xs font-medium text-red-300 transition hover:bg-red-400/[0.1] active:scale-[0.99]"
              >
                بازنشانی مرتب‌سازی
              </button>
            )}

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-11 w-full rounded-xl bg-sky text-xs font-bold text-black transition hover:bg-sky/90 active:scale-[0.99]"
            >
              تأیید
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
