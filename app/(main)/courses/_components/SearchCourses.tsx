"use client";

import { useEffect, useRef } from "react";
import { FiSearch, FiX } from "react-icons/fi";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function SearchCourses({ value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        event.stopPropagation();

        inputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleShortcut, true);

    return () => {
      window.removeEventListener("keydown", handleShortcut, true);
    };
  }, []);

  return (
    <div className="group relative w-full">
      <FiSearch className="pointer-events-none absolute right-4 top-1/2 z-10 size-[18px] -translate-y-1/2 text-white/45 transition-colors duration-200 group-focus-within:text-sky" />

      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="جستجوی دوره یا قدم..."
        aria-label="جستجوی دوره یا قدم"
        autoComplete="off"
        className="h-12 w-full rounded-xl border border-white/[0.1] bg-white/[0.06] pl-20 pr-12 text-sm text-white outline-none transition-all duration-300 placeholder:text-white/40 hover:border-white/20 hover:bg-white/[0.08] focus:border-sky/50 focus:bg-white/[0.09] focus:shadow-[0_0_0_3px_rgba(56,189,248,0.08)] sm:h-[50px] sm:rounded-2xl"
      />

      {value.length > 0 ? (
        <button
          type="button"
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          aria-label="پاک کردن جستجو"
          title="پاک کردن جستجو"
          className="absolute left-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-white/45 transition-colors duration-200 hover:bg-white/[0.08] hover:text-white active:scale-95"
        >
          <FiX className="size-[17px]" />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-md border border-white/[0.1] bg-white/[0.05] px-2 py-1 text-[10px] font-medium text-white/40 transition-colors group-focus-within:border-sky/30 group-focus-within:text-sky/70">
          <span>Ctrl</span>
          <span className="text-white/25">+</span>
          <span>K</span>
        </kbd>
      )}
    </div>
  );
}
