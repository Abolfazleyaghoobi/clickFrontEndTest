"use client";

import { useEffect, useMemo, useState } from "react";
import {
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle,
} from "react-icons/hi2";
import { FiCheck } from "react-icons/fi";

import type { Mode, Status } from "../_lib/auth.utils.ts";
import {
  CHECK_START_MS,
  CHECK_STEP_MS,
  REVEAL_START_MS,
  REVEAL_STEP_MS,
  randomChar,
} from "../_lib/auth.utils";

type VerifyStageProps = {
  text: string;
  status: Exclude<Status, "idle">;
  mode: Mode;
  message: string | null;
};

export default function VerifyStage({
  text,
  status,
  mode,
  message,
}: VerifyStageProps) {
  const chars = useMemo(() => Array.from(text), [text]);
  const count = chars.length;

  const [tick, setTick] = useState(0);
  const [scramble, setScramble] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(0);
  const [checks, setChecks] = useState(0);

  // Scramble characters during verification.
  useEffect(() => {
    if (status !== "checking") return;

    const interval = setInterval(() => {
      setScramble(Array.from({ length: count }, () => randomChar()));
      setTick((value) => value + 1);
    }, 75);

    const timers = Array.from({ length: count }, (_, index) =>
      setTimeout(
        () => setRevealed(index + 1),
        REVEAL_START_MS + index * REVEAL_STEP_MS,
      ),
    );

    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, [status, count]);

  // Turn each character into a check icon after success.
  useEffect(() => {
    if (status !== "success") return;

    const timers = Array.from({ length: count }, (_, index) =>
      setTimeout(
        () => setChecks(index + 1),
        CHECK_START_MS + index * CHECK_STEP_MS,
      ),
    );

    return () => timers.forEach(clearTimeout);
  }, [status, count]);

  const statusLine =
    status === "checking"
      ? {
          text: "در حال بررسی…",
          className: "text-sky",
        }
      : status === "success"
        ? {
            text:
              mode === "login"
                ? "تأیید شد؛ در حال ورود…"
                : "حسابت ساخته شد؛ خوش اومدی!",
            className: "text-emerald-400",
          }
        : {
            text: message ?? "مشکلی پیش آمد. دوباره تلاش کن.",
            className: "text-red-400",
          };

  return (
    <div
      aria-live="polite"
      className="flex min-h-[220px] flex-col items-center justify-center gap-6 animate-fade-in"
    >
      <p className="text-xs text-muted">
        {mode === "login" ? "ورود به حساب" : "ساخت حساب"}
      </p>

      <div
        dir="ltr"
        aria-hidden
        className={`flex w-full justify-center gap-1 ${
          status === "error" ? "uc-shake" : ""
        }`}
      >
        {chars.map((char, index) => {
          const isScrambling = status === "checking" && index >= revealed;
          const isCheck = status === "success" && index < checks;
          const shown = isScrambling ? scramble[index] || randomChar() : char;

          const tone =
            status === "success"
              ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-300 shadow-[0_0_22px_rgba(52,211,153,0.22)]"
              : status === "error"
                ? "border-red-400/60 bg-red-400/10 text-red-300 shadow-[0_0_22px_rgba(248,113,113,0.2)]"
                : "border-sky/40 bg-sky/[0.06] text-sky";

          return (
            <div
              key={index}
              style={
                status === "success"
                  ? { animationDelay: `${index * 50}ms` }
                  : undefined
              }
              className={`
                flex h-12 min-w-0 max-w-10 flex-1 items-center justify-center
                overflow-hidden rounded-xl border font-mono text-lg font-bold
                transition-[border-color,background-color,box-shadow,color] duration-300
                ${tone}
                ${status === "success" ? "uc-pop" : ""}
              `}
            >
              {isCheck ? (
                <FiCheck key="check" size={18} className="uc-land" />
              ) : (
                <span
                  key={
                    isScrambling ? `s-${tick}-${index}` : `c-${index}-${char}`
                  }
                  className={isScrambling ? "uc-roll" : "uc-land"}
                >
                  {shown}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p
        className={`
          flex min-h-5 items-center justify-center gap-1.5
          text-xs transition-colors duration-300
          ${statusLine.className}
        `}
      >
        {status === "checking" && (
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-sky/30 border-t-sky" />
        )}

        {status === "success" && <HiOutlineCheckCircle className="h-4 w-4" />}

        {status === "error" && (
          <HiOutlineExclamationCircle className="h-4 w-4" />
        )}

        {statusLine.text}
      </p>
    </div>
  );
}
