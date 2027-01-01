"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";

import type { Filter } from "../_types/course.types";
import { COURSE_FILTERS } from "../_constants/course.constants";

type Props = {
  search: string;
  filter: Filter;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: Filter) => void;
};

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export default function CoursesToolbar({
  search,
  filter,
  onSearchChange,
  onFilterChange,
}: Props) {
  const [open, setOpen] = useState(false);

  // Consider the first filter as the default filter.
  const isFiltered = filter !== COURSE_FILTERS[0]?.value;

  // Lock page scroll and close the sheet with Escape.
  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      className="
        mb-6
        rounded-2xl
        border border-white/[0.07]
        bg-white/[0.025]
        p-2.5
        backdrop-blur-xl
        sm:p-3
      "
    >
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search */}
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-white/30" />

          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="جستجوی دوره..."
            className="
              h-11
              w-full
              rounded-xl
              border border-white/[0.06]
              bg-black/20
              pr-10
              pl-10
              text-sm
              text-white
              outline-none
              transition
              placeholder:text-white/25
              focus:border-white/15
            "
          />

          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="پاک کردن جستجو"
              className="
                absolute
                left-2
                top-1/2
                flex
                size-8
                -translate-y-1/2
                items-center
                justify-center
                rounded-lg
                text-white/30
                transition
                hover:bg-white/[0.05]
                hover:text-white
              "
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* Mobile: filter trigger */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="فیلتر"
          aria-haspopup="dialog"
          aria-expanded={open}
          className={[
            "relative flex size-11 shrink-0 items-center justify-center rounded-xl border transition active:scale-95 sm:hidden",
            isFiltered
              ? "border-white/20 bg-white/10 text-white"
              : "border-white/[0.06] bg-black/20 text-white/45",
          ].join(" ")}
        >
          <SlidersHorizontal className="size-4" />

          {isFiltered && (
            <span className="absolute -left-1 -top-1 size-2.5 rounded-full border-2 border-[#0b1220] bg-sky-400" />
          )}
        </button>

        {/* Tablet / Desktop: inline filters */}
        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-black/20 text-white/35">
            <SlidersHorizontal className="size-4" />
          </div>

          {COURSE_FILTERS.map((item) => {
            const active = filter === item.value;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onFilterChange(item.value)}
                className={[
                  "h-11 rounded-xl px-4 text-sm transition lg:min-w-[90px]",
                  active
                    ? "bg-white text-black"
                    : "border border-white/[0.06] bg-black/20 text-white/45 hover:text-white",
                ].join(" ")}
              >
                <span className="block truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile: bottom sheet */}
      <MobileFilterPortal
        open={open}
        filter={filter}
        onClose={() => setOpen(false)}
        onFilterChange={(value) => {
          onFilterChange(value);
          setOpen(false);
        }}
      />
    </div>
  );
}

type MobileFilterPortalProps = {
  open: boolean;
  filter: Filter;
  onClose: () => void;
  onFilterChange: (value: Filter) => void;
};

function MobileFilterPortal({
  open,
  filter,
  onClose,
  onFilterChange,
}: MobileFilterPortalProps) {
  // Prevent server-side access to document.body and avoid hydration mismatches.
  const mounted = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  if (!mounted) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-50 sm:hidden ${
        open
          ? "visible pointer-events-auto [transition:visibility_0s]"
          : "invisible pointer-events-none [transition:visibility_0s_linear_0.3s]"
      }`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="فیلتر دوره‌ها"
        className={`absolute inset-x-0 bottom-0 h-auto max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-white/[0.08] bg-[#0b1220] px-4 pt-3 transition-transform duration-300 ease-out ${
          open ? "translate-y-0" : "translate-y-[110%]"
        }`}
        style={{
          paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))",
        }}
      >
        {/* Handle */}
        <div className="mx-auto h-1 w-10 rounded-full bg-white/15" />

        <div className="mb-3 mt-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-white">فیلتر دوره‌ها</h3>

          <button
            type="button"
            onClick={onClose}
            className="text-xs text-white/40 active:text-white"
          >
            بستن
          </button>
        </div>

        <div className="space-y-1.5">
          {COURSE_FILTERS.map((item) => {
            const active = filter === item.value;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onFilterChange(item.value)}
                className={[
                  "flex h-14 w-full items-center gap-3 rounded-2xl border px-4 text-start transition active:scale-[0.99]",
                  active
                    ? "border-white/20 bg-white/10"
                    : "border-transparent bg-white/[0.03] active:bg-white/[0.06]",
                ].join(" ")}
              >
                <span
                  className={`flex-1 text-sm font-medium ${
                    active ? "text-white" : "text-white/70"
                  }`}
                >
                  {item.label}
                </span>

                <span
                  className={[
                    "flex size-5 shrink-0 items-center justify-center rounded-full border transition",
                    active
                      ? "border-white bg-white text-black"
                      : "border-white/15",
                  ].join(" ")}
                >
                  {active && <Check className="size-3" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
