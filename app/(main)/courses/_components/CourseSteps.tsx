"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, CheckCircle2, LoaderCircle, Lock, X } from "lucide-react";
import { FaDiamond } from "react-icons/fa6";

import type { CourseStep } from "../_types/course.types";
import { toFa } from "../_utils/course.utils";
import StepItem from "./StepItem";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

type Props = {
  courseId: string;
  steps: CourseStep[];
};

type ActivationType = "free" | "green" | "purple";

type Balances = {
  green: number | null;
  purple: number | null;
};

function readBalance(value: unknown): number | null {
  if (typeof value !== "number" && typeof value !== "string") {
    return null;
  }

  if (String(value).trim() === "") return null;

  const parsed = Number(value);

  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function getErrorMessage(message: unknown): string {
  if (typeof message !== "string" || !message.trim()) {
    return "فعال‌سازی قدم ناموفق بود.";
  }

  const translations: Record<string, string> = {
    "You don't have enough step balance":
      "موجودی این نوع قدم برای فعال‌سازی کافی نیست.",
    "You don't have enough steps": "تعداد قدم‌های کافی برای فعال‌سازی ندارید.",
    "All previous steps must be completed before adding a new step":
      "برای فعال‌سازی این قدم، ابتدا باید تمام قدم‌های قبلی را تکمیل کنید.",
    "step User already completed": "این قدم قبلاً تکمیل شده است.",
  };

  return translations[message] ?? message;
}

export default function CourseSteps({ courseId, steps }: Props) {
  const router = useRouter();

  const [openId, setOpenId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const [balances, setBalances] = useState<Balances>({
    green: null,
    purple: null,
  });

  const [selectedStep, setSelectedStep] = useState<CourseStep | null>(null);

  const [activatedIds, setActivatedIds] = useState<Set<string>>(
    () => new Set(),
  );

  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!API_URL) return;

    let cancelled = false;

    const getUser = async () => {
      try {
        const response = await fetch(`${API_URL}/profile`, {
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) return;

        const result = await response.json();
        const profile = result?.data;

        if (cancelled) return;

        const id = profile?.id;

        if (id !== undefined && id !== null) {
          setUserId(String(id));
        }

        setBalances({
          green: readBalance(profile?.step_balance_green),
          purple: readBalance(profile?.step_balance_purple),
        });
      } catch {
        if (!cancelled) {
          setUserId(null);
        }
      }
    };

    getUser();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedStep) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !activatingId) {
        setSelectedStep(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedStep, activatingId]);

  const toggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  const closeModal = () => {
    if (activatingId) return;
    setSelectedStep(null);
  };

  const activateStep = async (type: ActivationType) => {
    if (!selectedStep) return;

    if (!API_URL) {
      setError("آدرس API تنظیم نشده است.");
      return;
    }

    // if (!userId) {
    //   setError("برای فعال کردن قدم، ابتدا وارد حساب کاربری شوید.");
    //   return;
    // }

    if (activatingId) return;

    if (type === "free" && !selectedStep.isFree) return;
    if (type !== "free" && selectedStep.isFree) return;

    if (type === "green" && balances.green === 0) {
      setError("موجودی قدم سبز شما کافی نیست.");
      return;
    }

    if (type === "purple" && balances.purple === 0) {
      setError("موجودی قدم بنفش شما کافی نیست.");
      return;
    }

    const numericCourseId = Number(courseId);
    const numericStepId = Number(selectedStep.id);
    const stepId = selectedStep.id;

    if (
      !Number.isInteger(numericCourseId) ||
      !Number.isInteger(numericStepId)
    ) {
      setError("شناسه دوره یا قدم معتبر نیست.");
      return;
    }

    setError("");
    setSuccess("");
    setActivatingId(stepId);

    try {
      const query = type === "free" ? "?isFree=yes" : `?type=${type}&isFree=no`;

      const response = await fetch(`${API_URL}/study_desk/add${query}`, {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          course_id: numericCourseId,
          step_id: numericStepId,
        }),
      });

      const result = await response.json();

      if (!response.ok || result?.status !== "success") {
        throw new Error(getErrorMessage(result?.message ?? result?.messagge));
      }

      const updatedUser = result?.data?.user;

      const green = readBalance(updatedUser?.step_balance_green);
      const purple = readBalance(updatedUser?.step_balance_purple);

      if (green !== null || purple !== null) {
        setBalances((current) => ({
          green: green ?? current.green,
          purple: purple ?? current.purple,
        }));
      }

      setActivatedIds((current) => {
        const next = new Set(current);
        next.add(stepId);
        return next;
      });

      setOpenId(stepId);
      setSelectedStep(null);
      setError("");
      setSuccess(`قدم «${selectedStep.title}» با موفقیت فعال شد.`);

      router.refresh();
    } catch (activationError) {
      setError(
        activationError instanceof Error
          ? activationError.message
          : "خطا در ارتباط با سرور.",
      );
    } finally {
      setActivatingId(null);
    }
  };

  const formatBalance = (value: number | null) => {
    return value === null ? "دریافت‌نشده" : toFa(value);
  };

  return (
    <section className="w-full min-w-0">
      {/* Header */}
      <div className="mb-4 flex min-w-0 flex-col gap-3 min-[480px]:flex-row min-[480px]:items-end min-[480px]:justify-between sm:mb-5">
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-black leading-7 sm:text-lg lg:text-xl">
            قدم‌های دوره
          </h2>

          <p className="mt-1 break-words text-[11px] leading-6 text-muted sm:text-xs">
            {toFa(steps.length)} قدم؛ هر قدم شامل ویدئو، تحقیق، کنفرانس و پروژه
          </p>
        </div>
      </div>

      {/* Success */}
      {success && (
        <div
          role="status"
          className="mb-4 flex min-w-0 items-center gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] p-3 text-emerald-400 sm:mb-5 sm:p-4"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
            <CheckCircle2 className="size-4" />
          </span>

          <p className="text-xs font-bold leading-6 sm:text-[13px]">
            {success}
          </p>
        </div>
      )}

      {/* Error */}
      {error && !selectedStep && (
        <div
          role="alert"
          className="mb-4 flex min-w-0 items-center gap-2.5 rounded-xl border border-red-500/15 bg-red-500/[0.05] p-3 sm:mb-5 sm:p-4"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-red-400">
            <AlertCircle className="size-4" />
          </span>

          <p className="min-w-0 text-xs leading-6 text-white/70 sm:text-[13px]">
            {error === "برای فعال کردن قدم، ابتدا وارد حساب کاربری شوید." ? (
              <>
                برای فعال کردن قدم، ابتدا وارد{" "}
                <Link
                  href="/login"
                  className="font-bold text-sky transition-colors hover:text-sky/70 hover:underline"
                >
                  حساب کاربری
                </Link>{" "}
                شوید.
              </>
            ) : (
              error
            )}
          </p>
        </div>
      )}

      {/* Steps */}
      {steps.length > 0 ? (
        <div className="grid min-w-0 grid-cols-1 gap-2.5 sm:gap-3 lg:gap-3.5">
          {steps.map((step, index) => {
            const activated =
              activatedIds.has(step.id) || step.stepStatus === "active";

            return (
              <StepItem
                key={step.id}
                courseId={courseId}
                step={step}
                index={index}
                open={openId === step.id}
                onToggle={() => toggle(step.id)}
                onActivate={() => {
                  setError("");
                  setSuccess("");
                  setSelectedStep(step);
                }}
                activated={activated}
                activating={activatingId === step.id}
              />
            );
          })}
        </div>
      ) : (
        <div className="flex min-h-36 w-full flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.1] px-4 py-8 text-center sm:min-h-44 sm:rounded-2xl sm:px-6">
          <p className="text-xs leading-7 text-muted sm:text-sm">
            هنوز قدمی برای این دوره منتشر نشده است.
          </p>
        </div>
      )}

      {/* Activation Modal */}
      {selectedStep && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center overflow-x-hidden overflow-y-auto overscroll-contain bg-black/70 px-3 py-4 backdrop-blur-md sm:items-center sm:p-5"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <button
            type="button"
            aria-label="بستن پنجره"
            onClick={closeModal}
            disabled={Boolean(activatingId)}
            className="absolute inset-0 size-full cursor-default"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="activation-title"
            className="relative z-10 my-auto flex w-full max-w-md min-w-0 max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-2xl border border-white/[0.13] bg-[#202a3a] shadow-[0_25px_80px_rgba(0,0,0,0.55)] sm:max-h-[min(90dvh,700px)] sm:rounded-2xl"
          >
            {/* Modal Header */}
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/[0.07] p-4 sm:gap-4 sm:p-6">
              <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-sky-300/20 bg-gradient-to-br from-sky-400/25 to-blue-500/10 text-sky-300 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] sm:size-11">
                  <Lock className="size-5" />
                </span>

                <div className="min-w-0 flex-1 pt-0.5">
                  <h3
                    id="activation-title"
                    className="text-sm font-black leading-6 text-white sm:text-base"
                  >
                    فعال‌سازی قدم
                  </h3>

                  <p className="mt-1 break-words text-xs leading-6 text-slate-300 sm:mt-2">
                    {selectedStep.title}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={Boolean(activatingId)}
                aria-label="بستن"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-slate-300 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white disabled:opacity-40"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
              {!userId ? (
                <div className="rounded-xl border border-red-500/40 bg-red-600/15 p-4">
                  <p className="text-sm font-medium leading-7 text-red-200">
                    برای فعال کردن قدم، ابتدا وارد{" "}
                    <Link
                      href="/login"
                      className="font-black text-sky-300 transition-colors hover:text-sky-200 hover:underline"
                    >
                      حساب کاربری
                    </Link>{" "}
                    شوید.
                  </p>
                </div>
              ) : selectedStep.isFree ? (
                <>
                  <div className="rounded-xl border border-emerald-400/25 bg-gradient-to-br from-emerald-400/[0.13] to-emerald-600/[0.04] p-3.5 sm:p-4">
                    <div className="flex items-center gap-2 text-emerald-300">
                      <CheckCircle2 className="size-5 shrink-0" />
                      <span className="text-sm font-bold">
                        این قدم رایگان است
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-6 text-slate-300">
                      برای فعال‌سازی این قدم هیچ موجودی از حساب شما کسر نمی‌شود.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => activateStep("free")}
                    disabled={Boolean(activatingId)}
                    className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-green-500 px-4 py-3 text-sm font-black text-[#062b1b] shadow-[0_4px_16px_rgba(16,185,129,0.2)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.99]"
                  >
                    {activatingId === selectedStep.id ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="size-4" />
                    )}
                    فعال‌سازی رایگان
                  </button>
                </>
              ) : (
                <>
                  <p className="mb-3 text-xs leading-6 text-slate-300 sm:mb-4">
                    نوع موجودی موردنظر برای فعال‌سازی را انتخاب کنید.
                  </p>

                  <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:gap-3.5">
                    {/* Green */}
                    <button
                      type="button"
                      onClick={() => activateStep("green")}
                      disabled={Boolean(activatingId) || balances.green === 0}
                      className="group relative flex min-w-0 flex-col items-start overflow-hidden rounded-xl border border-emerald-300/25 bg-gradient-to-br from-emerald-400/[0.13] via-emerald-500/[0.07] to-emerald-900/[0.12] p-3.5 text-start shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300/60 hover:from-emerald-400/20 hover:shadow-[0_10px_30px_rgba(16,185,129,0.12)] disabled:cursor-not-allowed disabled:opacity-40 min-[380px]:p-3.5 sm:p-4 active:scale-[0.99]"
                    >
                      <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-lime-200/40 bg-gradient-to-br from-lime-200 via-emerald-400 to-emerald-700 text-white shadow-[0_5px_0_#047857,0_8px_18px_rgba(16,185,129,0.3),inset_0_1px_2px_rgba(255,255,255,0.6)] transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_7px_0_#047857,0_12px_24px_rgba(16,185,129,0.4)] sm:size-12">
                        <span className="absolute inset-x-1 top-0 h-1/2 rounded-t-xl bg-gradient-to-b from-white/35 to-transparent" />
                        <FaDiamond
                          className="relative size-5 drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)]"
                          aria-hidden
                        />
                      </span>

                      <span className="mt-3 block text-sm font-black text-white sm:mt-4">
                        موجودی سبز
                      </span>

                      <span className="mt-2 block text-[11px] text-slate-300">
                        موجودی فعلی
                      </span>

                      <span className="mt-1 block break-words text-base font-black text-emerald-300">
                        {formatBalance(balances.green)}
                      </span>

                      <span className="mt-3 block text-[11px] font-bold leading-5 text-emerald-300">
                        {balances.green === 0
                          ? "موجودی کافی نیست"
                          : "انتخاب و فعال‌سازی"}
                      </span>
                    </button>

                    {/* Purple */}
                    <button
                      type="button"
                      onClick={() => activateStep("purple")}
                      disabled={Boolean(activatingId) || balances.purple === 0}
                      className="group relative flex min-w-0 flex-col items-start overflow-hidden rounded-xl border border-violet-300/25 bg-gradient-to-br from-violet-400/[0.15] via-purple-500/[0.08] to-violet-900/[0.12] p-3.5 text-start shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-violet-300/60 hover:from-violet-400/20 hover:shadow-[0_10px_30px_rgba(139,92,246,0.15)] disabled:cursor-not-allowed disabled:opacity-40 min-[380px]:p-3.5 sm:p-4 active:scale-[0.99]"
                    >
                      <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-fuchsia-200/40 bg-gradient-to-br from-fuchsia-200 via-violet-400 to-violet-800 text-white shadow-[0_5px_0_#5b21b6,0_8px_18px_rgba(139,92,246,0.3),inset_0_1px_2px_rgba(255,255,255,0.6)] transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_7px_0_#5b21b6,0_12px_24px_rgba(139,92,246,0.4)] sm:size-12">
                        <span className="absolute inset-x-1 top-0 h-1/2 rounded-t-xl bg-gradient-to-b from-white/35 to-transparent" />
                        <FaDiamond
                          className="relative size-5 drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)]"
                          aria-hidden
                        />
                      </span>

                      <span className="mt-3 block text-sm font-black text-white sm:mt-4">
                        موجودی بنفش
                      </span>

                      <span className="mt-2 block text-[11px] text-slate-300">
                        موجودی فعلی
                      </span>

                      <span className="mt-1 block break-words text-base font-black text-violet-300">
                        {formatBalance(balances.purple)}
                      </span>

                      <span className="mt-3 block text-[11px] font-bold leading-5 text-violet-300">
                        {balances.purple === 0
                          ? "موجودی کافی نیست"
                          : "انتخاب و فعال‌سازی"}
                      </span>
                    </button>
                  </div>

                  {/* Buy Steps */}
                  {balances.green === 0 && balances.purple === 0 && (
                    <Link
                      href="/payment"
                      className="mt-4 flex min-h-12 w-full items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/[0.10] px-4 py-3 text-sm font-black text-sky-300 transition-all duration-200 hover:border-sky-400/50 hover:bg-sky-500/[0.18] active:scale-[0.99]"
                    >
                      خرید استپ
                    </Link>
                  )}

                  {balances.green === null || balances.purple === null ? (
                    <p className="mt-4 rounded-lg border border-amber-300/15 bg-amber-300/[0.06] p-3 text-[11px] leading-6 text-amber-200">
                      موجودی واقعی بعضی از گزینه‌ها از API دریافت نشده است.
                      نتیجه نهایی انتخاب شما توسط سرور بررسی می‌شود.
                    </p>
                  ) : null}
                </>
              )}

              {/* Activation Error */}
              {error && userId && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-500/60 bg-red-600/20 p-3 text-xs leading-6 text-red-100 shadow-[0_0_18px_rgba(239,68,68,0.12)]"
                >
                  <AlertCircle className="mt-1 size-4 shrink-0 text-red-400" />
                  <span className="min-w-0 break-words font-medium">
                    {error}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
