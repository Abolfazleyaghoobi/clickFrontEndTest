"use client";

import Link from "next/link";
import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi";

export type ProfileStatusVariant = "not-found" | "error" | "unauthorized";

export interface ProfileStatusProps {
  variant: ProfileStatusVariant;
  errorMessage?: string;
  backHref?: string;
  backLabel?: string;
  onRetry?: () => void;
  retryLabel?: string;
  hideRetry?: boolean;
}

const COPY: Record<
  ProfileStatusVariant,
  {
    code: string;
    signal: string;
    hero: string;
    headline: string;
    subline: string;
    defaultBackLabel: string;
    defaultRetryLabel: string;
    hideRetryByDefault: boolean;
  }
> = {
  "not-found": {
    code: "404 / NOT FOUND",
    signal: "IDENTITY NOT DETECTED",
    hero: "NO USER",
    headline: "این کاربر وجود نداره!",
    subline:
      "دنبال کسی می‌گردی که اینجا پیداش نکردیم! شاید نام کاربری تغییر کرده یا آدرس رو اشتباه وارد کردی.",
    defaultBackLabel: "بازگشت به صفحه اصلی",
    defaultRetryLabel: "تلاش دوباره",
    hideRetryByDefault: false,
  },
  error: {
    code: "SYSTEM / ERROR",
    signal: "CONNECTION FAILED",
    hero: "NO SIGNAL",
    headline: "ارتباط برقرار نشد!",
    subline:
      "هنگام دریافت اطلاعات مشکلی پیش اومده. لطفاً کمی بعد دوباره امتحان کن.",
    defaultBackLabel: "بازگشت به صفحه اصلی",
    defaultRetryLabel: "تلاش دوباره",
    hideRetryByDefault: false,
  },
  unauthorized: {
    code: "401 / UNAUTHORIZED",
    signal: "ACCESS DENIED",
    hero: "NO ACCESS",
    headline: "دسترسی نداری!",
    subline: "برای دسترسی به این بخش باید وارد حساب کاربری خودت بشوی.",
    defaultBackLabel: "بازگشت به صفحه اصلی",
    defaultRetryLabel: "ورود به حساب",
    hideRetryByDefault: false,
  },
};

export default function ProfileStatus({
  variant,
  errorMessage,
  backHref = "/",
  backLabel,
  onRetry,
  retryLabel,
  hideRetry,
}: ProfileStatusProps) {
  const copy = COPY[variant];

  const finalBackLabel = backLabel ?? copy.defaultBackLabel;
  const finalRetryLabel = retryLabel ?? copy.defaultRetryLabel;
  const finalHideRetry = hideRetry ?? copy.hideRetryByDefault;

  function handleRetry() {
    if (onRetry) onRetry();
    else window.location.reload();
  }

  return (
    <>
      <style jsx global>{`
        @font-face {
          font-family: "Tiny5 Duo";
          src: url("/fonts/Geist,Tiny5_Duo/Tiny5_Duo/Tiny5Duo-VariableFont_BLED,JITT,ROND,wdth,wght.ttf")
            format("truetype");
          font-weight: 100 900;
          font-style: normal;
          font-display: swap;
        }
      `}</style>

      <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#041126] px-4 py-4 text-white sm:px-8 sm:py-6">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 bg-blue-500/[0.07] blur-[100px] sm:h-[420px] sm:w-[420px] sm:blur-[130px]" />
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
        </div>

        <section className="relative my-auto w-full max-w-[540px]">
          <div className="mb-5 flex items-center justify-between border-b border-[#16305e] pb-3 sm:mb-9 sm:pb-4">
            <span
              className="text-[9px] tracking-[0.12em] text-[#8ba0c2] sm:text-[10px] sm:tracking-[0.18em]"
              style={{ fontFamily: "'Tiny5 Duo', monospace" }}
            >
              CLICK UNIVERSITY
            </span>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 shrink-0 bg-red-400" />
              <span
                className="text-[9px] tracking-[0.08em] text-[#8ba0c2] sm:text-[10px] sm:tracking-[0.14em]"
                style={{ fontFamily: "'Tiny5 Duo', monospace" }}
              >
                {copy.code}
              </span>
            </div>
          </div>

          <div className="relative mb-5 flex min-h-[145px] items-center justify-center border border-[#16305e] bg-white/[0.015] sm:mb-9 sm:min-h-[190px]">
            <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-[#38bdf8]/70" />
            <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-[#38bdf8]/70" />
            <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-[#38bdf8]/70" />
            <span className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-[#38bdf8]/70" />

            <div className="relative flex max-w-full flex-col items-center gap-3 px-2 sm:gap-4">
              <h1
                className="select-none whitespace-nowrap text-[clamp(38px,11vw,82px)] leading-none tracking-[-0.07em] text-white sm:text-[clamp(48px,12vw,82px)]"
                style={{
                  fontFamily: "'Tiny5 Duo', monospace",
                  textShadow: "0 0 35px rgba(23,105,255,0.25)",
                }}
              >
                {copy.hero}
              </h1>

              <div className="flex max-w-full items-center gap-2">
                <span className="h-px w-5 shrink-0 bg-[#38bdf8]/40 sm:w-8" />
                <span
                  className="whitespace-nowrap text-[8px] tracking-[0.12em] text-[#8ba0c2] sm:text-[9px] sm:tracking-[0.2em]"
                  style={{ fontFamily: "'Tiny5 Duo', monospace" }}
                >
                  {copy.signal}
                </span>
                <span className="h-px w-5 shrink-0 bg-[#38bdf8]/40 sm:w-8" />
              </div>
            </div>
          </div>

          <div className="space-y-2 text-center sm:space-y-3">
            <h2 className="text-lg font-bold tracking-tight text-white sm:text-3xl">
              {copy.headline}
            </h2>
            <p className="mx-auto max-w-[360px] text-[11px] leading-6 text-[#8ba0c2] sm:text-sm sm:leading-8">
              {copy.subline}
            </p>

            {variant === "error" && errorMessage && (
              <p
                role="alert"
                className="mx-auto mt-2 max-w-[420px] rounded-xl border border-red-400/25 bg-red-500/[0.06] px-3.5 py-2.5 text-[11px] leading-6 text-red-300 sm:text-xs"
              >
                {errorMessage}
              </p>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:gap-3">
            <Link
              href={backHref}
              className="group flex min-h-11 flex-1 items-center justify-center gap-3 bg-[#1769ff] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#38bdf8] hover:text-[#041126]"
            >
              <span>{finalBackLabel}</span>
              <FiArrowLeft
                size={16}
                className="shrink-0 transition-transform group-hover:-translate-x-1"
              />
            </Link>

            {!finalHideRetry && (
              <button
                type="button"
                onClick={handleRetry}
                className="flex h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2 border border-[#16305e] px-4 text-xs text-[#8ba0c2] transition-colors hover:border-[#1769ff] hover:text-white sm:h-12 sm:w-auto sm:px-5 sm:text-sm"
              >
                {finalRetryLabel}
                <FiArrowUpRight size={15} />
              </button>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
