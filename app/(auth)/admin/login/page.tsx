"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiAlertCircle,
  FiArrowLeft,
  FiArrowRight,
  FiCheckCircle,
  FiPhone,
} from "react-icons/fi";

type Step = 1 | 2;
type CodeStatus = "idle" | "checking" | "success" | "error";
type LoginResult = { ok: boolean; message?: string };

const PHONE_LENGTH = 11;

/** رمز عبور: هر ۶ کاراکتر (حرف، عدد و نماد مثل # @ $) */
const CODE_LENGTH = 6;
const isValidCode = (value: string) => value.length === CODE_LENGTH;

// حداقل زمان انیمیشن چرخش خانه‌ها، تا حتی با سرور سریع هم دیده شود
const MIN_CHECK_MS = 1200;
const REVEAL_START_MS = 350;
const REVEAL_STEP_MS = 110;

const SCRAMBLE_POOL = "ABCDEFGHJKMNPQRSTUVWXYZ23456789#@$%&*!?";

const API_URL = "/api/backend";

const normalizeDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

const randomChar = () =>
  SCRAMBLE_POOL[Math.floor(Math.random() * SCRAMBLE_POOL.length)];

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/* ---------- Backend Login ---------- */

/** پیام را از هر شکلی که بک‌اند بفرستد می‌خواند: رشته، آرایه یا { message } */
function readMessage(value: unknown): string | null {
  if (typeof value === "string") return value.trim() || null;

  if (Array.isArray(value)) {
    const first = value.find((v): v is string => typeof v === "string" && !!v.trim());
    return first?.trim() ?? null;
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return readMessage(record.message) ?? readMessage(record.error);
  }

  return null;
}

/** اگر بک‌اند پیام فارسی داد همان را نشان می‌دهیم؛ پیام انگلیسی رایج ترجمه می‌شود */
function describeError(serverMessage: string | null, status: number): string {
  if (serverMessage) {
    if (/invalid|incorrect|wrong|credential|unauthori[sz]ed/i.test(serverMessage)) {
      return "شماره موبایل یا رمز عبور اشتباه است.";
    }
    if (/too many|rate limit/i.test(serverMessage)) {
      return "تعداد تلاش‌ها زیاد بود. کمی بعد دوباره امتحان کن.";
    }
    if (/not found/i.test(serverMessage)) {
      return "ادمینی با این شماره پیدا نشد.";
    }
    return serverMessage;
  }

  if (status === 429) return "تعداد تلاش‌ها زیاد بود. کمی بعد دوباره امتحان کن.";
  if (status >= 500) return "مشکلی در سرور پیش آمد. کمی بعد دوباره امتحان کن.";
  if (status === 404) return "ادمینی با این شماره پیدا نشد.";
  if (status === 400 || status === 401 || status === 403) {
    return "شماره موبایل یا رمز عبور اشتباه است.";
  }

  return `ورود با خطای ${status} مواجه شد.`;
}

async function verifyAdminLogin(
  phone: string,
  password: string,
): Promise<LoginResult> {
  let response: Response;

  try {
    response = await fetch(`/api/backend/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ phone, password }),
    });
  } catch {
    return {
      ok: false,
      message: "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کن.",
    };
  }

  const data = (await response.json().catch(() => null)) as unknown;
  const record =
    data && typeof data === "object" ? (data as Record<string, unknown>) : null;

  if (response.ok && record?.success !== false && record?.status !== "error") {
    return { ok: true };
  }

  const serverMessage = readMessage(record?.message) ?? readMessage(record?.error);

  return { ok: false, message: describeError(serverMessage, response.status) };
}

/* ---------- Code boxes ---------- */

type CodeBoxesProps = {
  value: string;
  status: CodeStatus;
  onChange: (value: string) => void;
};

function CodeBoxes({ value, status, onChange }: CodeBoxesProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [tick, setTick] = useState(0);
  const [scramble, setScramble] = useState<string[]>(() =>
    Array(CODE_LENGTH).fill(""),
  );
  const [revealed, setRevealed] = useState(0);

  const locked = status !== "idle";
  const activeIndex = Math.min(value.length, CODE_LENGTH - 1);

  // حالت بررسی: هر خانه بالا/پایین می‌شود و یکی‌یکی روی کاراکتر واقعی می‌نشیند
  useEffect(() => {
    if (status !== "checking") return;

    const interval = setInterval(() => {
      setScramble(Array.from({ length: CODE_LENGTH }, () => randomChar()));
      setTick((t) => t + 1);
    }, 75);

    const timers = Array.from({ length: CODE_LENGTH }, (_, i) =>
      setTimeout(
        () => setRevealed(i + 1),
        REVEAL_START_MS + i * REVEAL_STEP_MS,
      ),
    );

    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
      setRevealed(0);
    };
  }, [status]);

  // بعد از هر ریست، فوکوس برمی‌گردد و کیبورد باز می‌ماند
  useEffect(() => {
    if (status === "idle") inputRef.current?.focus();
  }, [status]);

  const moveCaretToEnd = () => {
    const el = inputRef.current;
    if (el) el.setSelectionRange(el.value.length, el.value.length);
  };

  return (
    <div className="relative" dir="ltr">
      <div
        aria-hidden
        className={`grid grid-cols-6 gap-2 sm:gap-2.5 ${
          status === "error" ? "ac-shake" : ""
        }`}
      >
        {Array.from({ length: CODE_LENGTH }, (_, i) => {
          const char = value[i] ?? "";
          const isActive = focused && !locked && i === activeIndex;
          const isScrambling = status === "checking" && i >= revealed;
          const shown = isScrambling ? scramble[i] : char;

          const tone =
            status === "success"
              ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-300 shadow-[0_0_24px_rgba(52,211,153,0.22)]"
              : status === "error"
                ? "border-red-400/60 bg-red-400/10 text-red-300 shadow-[0_0_24px_rgba(248,113,113,0.2)]"
                : status === "checking"
                  ? "border-sky/40 bg-sky/[0.06] text-sky"
                  : isActive
                    ? "border-blue/60 bg-white/[0.05] text-foreground ring-4 ring-blue/10"
                    : char
                      ? "border-white/15 bg-white/[0.04] text-foreground"
                      : "border-border bg-white/[0.02]";

          return (
            <div
              key={i}
              style={
                status === "success"
                  ? { animationDelay: `${i * 70}ms` }
                  : undefined
              }
              className={`
                relative flex h-14 items-center justify-center overflow-hidden
                rounded-xl border font-mono text-xl font-bold
                transition-[border-color,background-color,box-shadow,color] duration-300
                sm:h-[60px] sm:text-2xl
                ${tone}
                ${status === "success" ? "ac-pop" : ""}
              `}
            >
              {shown ? (
                <span
                  key={isScrambling ? `s-${tick}` : `c-${i}-${char}`}
                  className={isScrambling ? "ac-roll" : "ac-land"}
                >
                  {shown}
                </span>
              ) : (
                isActive && (
                  <span className="h-6 w-0.5 animate-pulse rounded-full bg-blue" />
                )
              )}
            </div>
          );
        })}
      </div>

      <input
        ref={inputRef}
        value={value}
        autoFocus
        readOnly={locked}
        maxLength={CODE_LENGTH}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        aria-label="رمز عبور ۶ کاراکتری"
        // هر کاراکتری مجاز است؛ فقط فاصله و کاراکترهای کنترلی حذف می‌شوند
        onChange={(event) =>
          onChange(
            // eslint-disable-next-line no-control-regex
            event.target.value.replace(/[\s\u0000-\u001f\u007f]/g, "").slice(0, CODE_LENGTH),
          )
        }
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

/* ---------- Page ---------- */

export default function AdminLoginPage() {
  const router = useRouter();

  const [step, setStep] = useState<Step>(1);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<CodeStatus>("idle");
  const [message, setMessage] = useState("");

  const alive = useRef(true);
  const pending = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    alive.current = true;
    const list = pending.current;

    return () => {
      alive.current = false;
      list.forEach(clearTimeout);
    };
  }, []);

  const phoneIsValid = /^09\d{9}$/.test(phone);

  const handlePhoneSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!phoneIsValid) return;
    setStep(2);
  };

  const verify = async (value: string) => {
    setStatus("checking");
    setMessage("");

    let result: LoginResult;

    try {
      const [res] = await Promise.all([
        verifyAdminLogin(phone, value),
        wait(MIN_CHECK_MS),
      ]);
      result = res;
    } catch {
      result = {
        ok: false,
        message: "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کن.",
      };
    }

    if (!alive.current) return;

    if (result.ok) {
      setStatus("success");

      // بعد از ورود موفق به پنل ادمین می‌رویم
      pending.current.push(
        setTimeout(() => {
          router.replace("/admin");
          router.refresh();
        }, 1100),
      );
      return;
    }

    setStatus("error");
    setMessage(result.message ?? "ورود ناموفق بود. دوباره تلاش کن.");

    // بعد از نمایش قرمز، خانه‌ها خالی می‌شوند و کاربر دوباره تلاش می‌کند
    pending.current.push(
      setTimeout(() => {
        setCode("");
        setStatus("idle");
      }, 1100),
    );
  };

  const handleCodeChange = (value: string) => {
    if (status !== "idle") return;

    setMessage("");
    setCode(value);

    // با پر شدن خانه‌ی ششم، خودکار بررسی می‌شود
    if (isValidCode(value)) void verify(value);
  };

  const changePhone = () => {
    if (status !== "idle") return;
    setCode("");
    setMessage("");
    setStep(1);
  };

  const statusLine =
    status === "checking"
      ? { text: "در حال بررسی…", className: "text-sky", icon: "spinner" }
      : status === "success"
        ? {
            text: "تأیید شد؛ در حال ورود…",
            className: "text-emerald-400",
            icon: "success",
          }
        : message
          ? { text: message, className: "text-red-400", icon: "error" }
          : {
              text: "رمز عبور ۶ کاراکتری‌ات را وارد کن.",
              className: "text-muted",
              icon: null,
            };

  return (
    <main
      dir="rtl"
      className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-navy-dark px-4 py-6"
    >
      <style>{`
        .ac-roll { animation: ac-drop 75ms linear both; }
        .ac-land { animation: ac-drop 260ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        .ac-pop { animation: ac-pop 520ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        .ac-shake { animation: ac-shake 480ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both; }

        @keyframes ac-drop {
          from { transform: translateY(-70%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes ac-pop {
          0% { transform: scale(1); }
          45% { transform: scale(1.14); }
          100% { transform: scale(1); }
        }
        @keyframes ac-shake {
          10%, 90% { transform: translateX(-2px); }
          20%, 80% { transform: translateX(4px); }
          30%, 50%, 70% { transform: translateX(-7px); }
          40%, 60% { transform: translateX(7px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .ac-roll, .ac-land, .ac-pop, .ac-shake { animation: none; }
        }
      `}</style>

      {/* Ambient glow background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-blue/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-sky/10 blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-sm animate-fade-in">
        {/* Card */}
        <div className="rounded-3xl border border-border bg-white/[0.02] p-6 shadow-[0_25px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-7">
          {/* Brand */}
          <div className="mb-7 flex flex-col items-center gap-3">
            <div className="relative h-12 w-12 overflow-hidden rounded-2xl ring-1 ring-white/15 shadow-[0_10px_30px_rgba(23,105,255,0.15)]">
              <Image
                src="/logo.jpg"
                alt="Click University"
                fill
                className="object-cover"
                priority
              />
            </div>

            <div className="text-center">
              <h1 className="text-base font-bold text-foreground">
                پنل مدیریت
              </h1>
              <p className="mt-1 text-xs text-muted">
                {step === 1
                  ? "شماره موبایل مدیر را وارد کن."
                  : "آخرین قدم؛ رمز عبور اختصاصی‌ات را بزن."}
              </p>
            </div>
          </div>

          <div key={step} className="animate-fade-in">
            {step === 1 ? (
              <form onSubmit={handlePhoneSubmit} noValidate>
                <label
                  htmlFor="admin-phone"
                  className="mb-1.5 block text-xs font-medium text-muted"
                >
                  شماره موبایل
                </label>

                <div className="group flex items-center gap-2.5 rounded-xl border border-border bg-white/[0.02] px-3.5 py-3 transition-colors duration-200 focus-within:border-blue/50 focus-within:bg-white/[0.04]">
                  <FiPhone
                    size={18}
                    className="shrink-0 text-muted transition-colors duration-200 group-focus-within:text-blue"
                  />

                  <input
                    id="admin-phone"
                    type="tel"
                    dir="ltr"
                    autoFocus
                    inputMode="numeric"
                    autoComplete="tel"
                    enterKeyHint="next"
                    maxLength={PHONE_LENGTH}
                    value={phone}
                    onChange={(event) =>
                      setPhone(
                        normalizeDigits(event.target.value)
                          .replace(/\D/g, "")
                          .slice(0, PHONE_LENGTH),
                      )
                    }
                    placeholder="09123456789"
                    className="w-full min-w-0 bg-transparent text-right text-sm text-foreground outline-none placeholder:text-right placeholder:text-muted/60 [&:-webkit-autofill]:[-webkit-text-fill-color:var(--foreground)] [&:-webkit-autofill]:[transition:background-color_9999s_ease-in-out_0s]"
                  />

                  {phone.length > 0 && (
                    <span
                      className={`shrink-0 font-mono text-[10px] tabular-nums ${
                        phoneIsValid ? "text-sky" : "text-muted/60"
                      }`}
                    >
                      {phone.length}/{PHONE_LENGTH}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!phoneIsValid}
                  className="group relative mt-5 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-blue py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(23,105,255,0.3)] transition-all duration-300 hover:bg-blue/90 hover:shadow-[0_15px_40px_rgba(23,105,255,0.4)] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                >
                  ادامه
                  <FiArrowLeft
                    size={16}
                    className="transition-transform duration-300 group-hover:-translate-x-1"
                  />
                </button>
              </form>
            ) : (
              <div>
                {/* Phone chip */}
                <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-border bg-white/[0.03] py-2 pe-2 ps-3.5">
                  <FiPhone size={16} className="shrink-0 text-muted" />

                  <span
                    dir="ltr"
                    className="flex-1 text-right font-mono text-sm tracking-wide text-foreground"
                  >
                    {phone}
                  </span>

                  <button
                    type="button"
                    onClick={changePhone}
                    disabled={status !== "idle"}
                    className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-sky transition-colors duration-200 hover:bg-sky/10 hover:text-blue disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    تغییر
                  </button>
                </div>

                <CodeBoxes
                  value={code}
                  status={status}
                  onChange={handleCodeChange}
                />

                {/* Status line */}
                <p
                  aria-live="polite"
                  className={`mt-4 flex min-h-5 items-start justify-center gap-1.5 text-center text-xs leading-6 transition-colors duration-300 ${statusLine.className}`}
                >
                  {statusLine.icon === "spinner" && (
                    <span className="mt-1 h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-sky/30 border-t-sky" />
                  )}
                  {statusLine.icon === "success" && (
                    <FiCheckCircle size={14} className="mt-1 shrink-0" />
                  )}
                  {statusLine.icon === "error" && (
                    <FiAlertCircle size={14} className="mt-1 shrink-0" />
                  )}
                  <span className="min-w-0 break-words">{statusLine.text}</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Back to home */}
        <div className="mt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors duration-200 hover:text-foreground"
          >
            <FiArrowRight size={13} />
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    </main>
  );
}
