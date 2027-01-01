"use client";

import { useEffect, useState } from "react";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";

import type { PathFilter } from "../_types/path.types";
import { PATH_FILTERS } from "../_constants/path.constants";

type Props = {
  search: string;
  filter: PathFilter;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: PathFilter) => void;
};

type MobileFilterPortalProps = {
  open: boolean;
  filter: PathFilter;
  onClose: () => void;
  onFilterChange: (value: PathFilter) => void;
};

export default function PathsToolbar({
  search,
  filter,
  onSearchChange,
  onFilterChange,
}: Props) {
  const [open, setOpen] = useState(false);

  const isFiltered = filter !== PATH_FILTERS[0]?.value;

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <section className="rounded-2xl border border-border bg-navy p-3 sm:p-4">
        <div className="flex items-center gap-3">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />

            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="جستجوی عنوان، شناسه یا توضیحات مسیر..."
              aria-label="جستجوی مسیرها"
              className="h-11 w-full rounded-xl border border-border bg-background pr-10 pl-10 text-sm text-white outline-none transition placeholder:text-muted/70 hover:border-blue/40 focus:border-blue focus:ring-2 focus:ring-blue/15"
            />

            {search && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="پاک کردن جستجو"
                className="absolute left-2 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted transition hover:bg-blue/10 hover:text-sky"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="باز کردن فیلترها"
            aria-haspopup="dialog"
            aria-expanded={open}
            className={`relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition active:scale-95 sm:hidden ${
              isFiltered
                ? "border-blue/40 bg-blue/15 text-sky"
                : "border-border bg-background text-muted hover:border-blue/40 hover:text-white"
            }`}
          >
            <SlidersHorizontal className="size-4" />

            {isFiltered && (
              <span className="absolute -left-1 -top-1 size-2.5 rounded-full border-2 border-navy bg-sky" />
            )}
          </button>

          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-background text-muted">
              <SlidersHorizontal className="size-4" />
            </div>

            {PATH_FILTERS.map((item) => {
              const active = filter === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onFilterChange(item.value)}
                  aria-pressed={active}
                  className={`h-11 cursor-pointer rounded-xl border px-4 text-sm transition active:scale-[0.98] lg:min-w-[90px] ${
                    active
                      ? "border-blue/40 bg-blue/15 font-semibold text-sky"
                      : "border-border bg-background text-muted hover:border-blue/40 hover:text-white"
                  }`}
                >
                  <span className="block truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <MobileFilterPortal
        open={open}
        filter={filter}
        onClose={() => setOpen(false)}
        onFilterChange={(value) => {
          onFilterChange(value);
          setOpen(false);
        }}
      />
    </>
  );
}

function MobileFilterPortal({
  open,
  filter,
  onClose,
  onFilterChange,
}: MobileFilterPortalProps) {
  return (
    <div
      className={`fixed inset-0 z-50 sm:hidden ${
        open ? "visible pointer-events-auto" : "invisible pointer-events-none"
      }`}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-navy-dark/85 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="فیلتر مسیرها"
        className={`absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-border bg-navy px-4 pt-3 transition-transform duration-300 ease-out ${
          open ? "translate-y-0" : "translate-y-[110%]"
        }`}
        style={{
          paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))",
        }}
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-muted/40" />

        <div className="mb-4 mt-5 flex items-center justify-between">
          <h3 className="text-base font-bold text-white">فیلتر مسیرها</h3>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-2 py-1 text-xs text-muted transition hover:bg-blue/10 hover:text-sky"
          >
            بستن
          </button>
        </div>

        <div className="space-y-2">
          {PATH_FILTERS.map((item) => {
            const active = filter === item.value;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onFilterChange(item.value)}
                aria-pressed={active}
                className={`flex h-14 w-full cursor-pointer items-center gap-3 rounded-xl border px-4 text-start transition active:scale-[0.99] ${
                  active
                    ? "border-blue/40 bg-blue/15"
                    : "border-border bg-background hover:border-blue/30 hover:bg-blue/[0.05]"
                }`}
              >
                <span
                  className={`flex-1 text-sm font-medium ${
                    active ? "text-sky" : "text-muted"
                  }`}
                >
                  {item.label}
                </span>

                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full border transition ${
                    active
                      ? "border-blue bg-blue text-white"
                      : "border-muted/40"
                  }`}
                >
                  {active && <Check className="size-3" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
