"use client";

import { useRef, useState } from "react";

export const CODE_LENGTH = 6;

// حروف شبیه به هم (O/0 و I/1/L) حذف شدند تا کد تصادفی خوانا باشد
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateCode() {
  const bytes = new Uint32Array(CODE_LENGTH);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (n) => CODE_CHARS[n % CODE_CHARS.length]).join("");
}

export const isValidCode = (code: string) => /^[a-zA-Z0-9]{6}$/.test(code);

const ACCENTS = {
  sky: {
    active: "border-sky-400 bg-sky-400/10 ring-4 ring-sky-400/10",
    filled: "border-white/15 bg-white/[0.05] text-sky-300",
    caret: "bg-sky-400",
  },
  violet: {
    active: "border-violet-400 bg-violet-400/10 ring-4 ring-violet-400/10",
    filled: "border-white/15 bg-white/[0.05] text-violet-300",
    caret: "bg-violet-400",
  },
} as const;

type Props = {
  value: string;
  onChange: (value: string) => void;
  onEnter?: () => void;
  accent?: keyof typeof ACCENTS;
  autoFocus?: boolean;
};

export default function CodeInput({
  value,
  onChange,
  onEnter,
  accent = "sky",
  autoFocus,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const a = ACCENTS[accent];

  const activeIndex = Math.min(value.length, CODE_LENGTH - 1);

  const moveCaretToEnd = () => {
    const el = inputRef.current;
    if (el) el.setSelectionRange(el.value.length, el.value.length);
  };

  return (
    <div className="relative" dir="ltr">
      <div className="grid grid-cols-6 gap-2 sm:gap-2.5" aria-hidden>
        {Array.from({ length: CODE_LENGTH }, (_, i) => {
          const char = value[i];
          const isActive = focused && i === activeIndex;

          return (
            <div
              key={i}
              className={`
                relative flex h-[52px] items-center justify-center rounded-xl border
                font-mono text-xl font-bold transition-all duration-200 sm:h-14 sm:text-2xl
                ${
                  isActive
                    ? a.active
                    : char
                      ? a.filled
                      : "border-white/10 bg-white/[0.02]"
                }
              `}
            >
              {char}
              {isActive && !char && (
                <span
                  className={`h-6 w-0.5 animate-pulse rounded-full ${a.caret}`}
                />
              )}
            </div>
          );
        })}
      </div>

      <input
        ref={inputRef}
        value={value}
        autoFocus={autoFocus}
        maxLength={CODE_LENGTH}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        aria-label="کد ورود ۶ کاراکتری"
        onChange={(event) =>
          onChange(
            event.target.value.replace(/[^a-zA-Z0-9]/g, "").slice(0, CODE_LENGTH),
          )
        }
        onKeyDown={(event) => {
          if (event.key === "Enter") onEnter?.();
        }}
        onFocus={() => {
          setFocused(true);
          moveCaretToEnd();
        }}
        onClick={moveCaretToEnd}
        onBlur={() => setFocused(false)}
        className="absolute inset-0 h-full w-full cursor-text text-base opacity-0"
      />
    </div>
  );
}