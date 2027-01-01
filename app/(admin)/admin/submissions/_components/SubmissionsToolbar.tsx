"use client";

import { useEffect, useState } from "react";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";

import { SUBMISSION_FILTERS } from "../_constants/submission.constants";
import type { SubmissionFilter } from "../_types/submission.types";

type Props = {
  query: string;
  filter: SubmissionFilter;
  onQueryChange: (value: string) => void;
  onFilterChange: (value: SubmissionFilter) => void;
};

export default function SubmissionsToolbar({
  query,
  filter,
  onQueryChange,
  onFilterChange,
}: Props) {
  const [open, setOpen] = useState(false);

  const isFiltered = filter !== SUBMISSION_FILTERS[0]?.value;

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <div className="mb-5 rounded-2xl border border-blue-400/15 bg-[#0b1424] p-2.5 sm:p-3">
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search */}
          <div className="group relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-blue-200/35 transition-colors duration-200 group-focus-within:text-blue-300"
            />

            <input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="جستجوی پروژه یا نام کاربری..."
              aria-label="جستجوی ارسال‌ها"
              className="h-11 w-full rounded-xl border border-blue-300/10 bg-[#081020] pr-10 pl-10 text-xs text-blue-50 outline-none transition-colors duration-200 placeholder:text-blue-100/25 focus:border-blue-400/40 focus:bg-[#0d1b30]"
            />

            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="پاک کردن جستجو"
                className="absolute left-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-blue-200/40 transition-colors duration-150 hover:bg-blue-400/10 hover:text-blue-200"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Mobile filter button */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="فیلتر ارسال‌ها"
            aria-haspopup="dialog"
            aria-expanded={open}
            className={[
              "relative flex size-11 shrink-0 items-center justify-center rounded-xl border transition-colors active:scale-95 sm:hidden",
              isFiltered
                ? "border-blue-400/40 bg-blue-500/15 text-blue-200"
                : "border-blue-300/10 bg-[#081020] text-blue-200/45 hover:border-blue-400/25 hover:text-blue-200",
            ].join(" ")}
          >
            <SlidersHorizontal className="size-4" />

            {isFiltered && (
              <span
                aria-hidden="true"
                className="absolute -left-1 -top-1 size-2.5 rounded-full border-2 border-[#0b1424] bg-blue-400"
              />
            )}
          </button>

          {/* Tablet / Desktop filters */}
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <div
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-blue-300/10 bg-[#081020] text-blue-300/50"
            >
              <SlidersHorizontal className="size-4" />
            </div>

            {SUBMISSION_FILTERS.map((item) => {
              const active = filter === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onFilterChange(item.value)}
                  aria-pressed={active}
                  className={[
                    "h-11 rounded-xl border px-4 text-xs transition-colors duration-200 lg:min-w-[90px]",
                    active
                      ? "border-blue-400/40 bg-blue-500/15 font-medium text-blue-200"
                      : "border-blue-300/10 bg-[#081020] text-blue-100/45 hover:border-blue-400/25 hover:bg-blue-500/[0.07] hover:text-blue-100/80",
                  ].join(" ")}
                >
                  <span className="block truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile bottom sheet */}
      <div
        className={`fixed inset-0 z-50 sm:hidden ${
          open ? "pointer-events-auto visible" : "pointer-events-none invisible"
        }`}
        aria-hidden={!open}
      >
        {/* Backdrop */}
        <button
          type="button"
          tabIndex={open ? 0 : -1}
          aria-label="بستن فیلتر"
          onClick={() => setOpen(false)}
          className={`absolute inset-0 h-full w-full bg-[#030914]/75 backdrop-blur-sm transition-opacity duration-300 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Bottom sheet */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label="فیلتر ارسال‌ها"
          className={`absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-blue-400/20 bg-[#0b1424] px-4 pt-3 transition-transform duration-300 ease-out ${
            open ? "translate-y-0" : "translate-y-full"
          }`}
          style={{
            paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))",
          }}
        >
          {/* Handle */}
          <div className="mx-auto h-1 w-10 rounded-full bg-blue-300/20" />

          {/* Header */}
          <div className="mb-3 mt-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-blue-50">فیلتر ارسال‌ها</h3>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex size-8 items-center justify-center rounded-lg text-blue-200/45 transition-colors hover:bg-blue-400/10 hover:text-blue-200"
              aria-label="بستن فیلتر"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Filters */}
          <div className="space-y-1.5">
            {SUBMISSION_FILTERS.map((item) => {
              const active = filter === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    onFilterChange(item.value);
                    setOpen(false);
                  }}
                  aria-pressed={active}
                  className={[
                    "flex h-14 w-full items-center gap-3 rounded-2xl border px-4 text-start transition-colors active:scale-[0.99]",
                    active
                      ? "border-blue-400/35 bg-blue-500/10"
                      : "border-blue-300/[0.07] bg-[#081020] hover:border-blue-400/20 hover:bg-blue-500/[0.05]",
                  ].join(" ")}
                >
                  <span
                    className={`flex-1 text-sm font-medium ${
                      active ? "text-blue-200" : "text-blue-100/65"
                    }`}
                  >
                    {item.label}
                  </span>

                  <span
                    className={[
                      "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                      active
                        ? "border-blue-400 bg-blue-500 text-white"
                        : "border-blue-200/20 text-transparent",
                    ].join(" ")}
                  >
                    {active && <Check className="size-3" strokeWidth={3} />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
