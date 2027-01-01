"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LuCheck, LuChevronDown } from "react-icons/lu";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  /** رنگ نقطه (hex) */
  dotColor?: string;
  count?: number;
}

interface Props<T extends string> {
  label: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

const nf = new Intl.NumberFormat("fa-IR");

function Dot({ color }: { color?: string }) {
  return (
    <span
      aria-hidden
      style={color ? { backgroundColor: color } : undefined}
      className="size-2.5 shrink-0 rounded-full"
    />
  );
}

export default function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  className = "",
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const selected = options[selectedIndex];

  useEffect(() => {
    if (!open) return;

    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function openList() {
    setActive(selectedIndex);
    setOpen(true);
  }

  function choose(next: T) {
    onChange(next);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return openList();
      setActive((i) =>
        e.key === "ArrowDown"
          ? Math.min(i + 1, options.length - 1)
          : Math.max(i - 1, 0),
      );
    } else if (e.key === "Enter" && open && active >= 0) {
      e.preventDefault();
      choose(options[active].value);
    }
  }

  return (
    <div
      ref={rootRef}
      onKeyDown={onKeyDown}
      className={`relative min-w-0 ${className}`}
    >
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={label}
        onClick={() => (open ? setOpen(false) : openList())}
        className={`flex h-11 w-full touch-manipulation items-center gap-2 rounded-xl border bg-transparent px-3 text-xs font-semibold text-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
          open ? "border-blue" : "border-border hover:border-foreground/30"
        }`}
      >
        {selected.dotColor && <Dot color={selected.dotColor} />}
        <span className="min-w-0 flex-1 truncate text-right">
          {selected.label}
        </span>
        {typeof selected.count === "number" && (
          <span className="shrink-0 rounded-full bg-black/5 px-2 py-0.5 text-[11px] tabular-nums text-muted dark:bg-white/10">
            {nf.format(selected.count)}
          </span>
        )}
        <LuChevronDown
          aria-hidden
          className={`size-4 shrink-0 text-muted transition-transform duration-200 motion-reduce:transition-none ${
            open ? "rotate-180 text-blue" : ""
          }`}
        />
      </button>

      {open && (
        <>
          <div
            aria-hidden
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] sm:hidden"
          />

          <div
            id={listId}
            role="listbox"
            aria-label={label}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[70dvh] overflow-y-auto rounded-t-3xl border border-border bg-white p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-2xl dark:bg-[#0b1220] sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-full sm:mt-2 sm:w-full sm:min-w-52 sm:rounded-2xl sm:p-1.5 sm:pb-1.5"
          >
            <div className="mb-1 flex flex-col items-center gap-2 px-2 pt-1 sm:hidden">
              <span aria-hidden className="h-1 w-10 rounded-full bg-foreground/15" />
              <p className="w-full pb-1 text-right text-xs font-bold text-muted">
                {label}
              </p>
            </div>

            {options.map((o, i) => {
              const isSelected = o.value === value;
              return (
                <button
                  key={o.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => choose(o.value)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex min-h-12 w-full touch-manipulation items-center gap-2.5 rounded-xl px-3 text-right text-sm transition-colors sm:min-h-10 sm:text-xs ${
                    isSelected
                      ? "bg-blue/10 font-bold text-blue"
                      : "font-medium text-foreground"
                  } ${
                    active === i && !isSelected
                      ? "bg-black/5 dark:bg-white/10"
                      : ""
                  }`}
                >
                  {o.dotColor ? (
                    <Dot color={o.dotColor} />
                  ) : (
                    <span aria-hidden className="size-2.5 shrink-0" />
                  )}
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  {typeof o.count === "number" && (
                    <span className="shrink-0 rounded-full bg-black/5 px-2 py-0.5 text-[11px] tabular-nums text-muted dark:bg-white/10">
                      {nf.format(o.count)}
                    </span>
                  )}
                  {isSelected && (
                    <LuCheck aria-hidden className="size-4 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
