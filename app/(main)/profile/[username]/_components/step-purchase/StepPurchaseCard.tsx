"use client";

import { useState, type FormEvent } from "react";
import {
  HiOutlineBolt,
  HiOutlineArrowTrendingUp,
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle,
} from "react-icons/hi2";

interface StepPurchaseCardProps {
  stepBalance: number;
}

type RequestStatus = "idle" | "submitting" | "success" | "error";

export default function StepPurchaseCard({ stepBalance }: StepPurchaseCardProps) {
  const [targetStep, setTargetStep] = useState("");
  const [status, setStatus] = useState<RequestStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsedTarget = Number(targetStep);

    if (!targetStep || Number.isNaN(parsedTarget) || parsedTarget <= stepBalance) {
      setStatus("error");
      setErrorMessage(`استپ مورد نظر باید عددی بزرگ‌تر از ${stepBalance} باشه.`);
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    // TODO: replace with a real call to _services once the admin-panel endpoint is ready
    await new Promise((resolve) => setTimeout(resolve, 1200));

    setStatus("success");
  };

  return (
    <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HiOutlineArrowTrendingUp className="h-5 w-5 text-blue" />
          <h2 className="text-base font-semibold text-foreground">ارتقای استپ</h2>
        </div>

        <span className="flex items-center gap-1.5 rounded-full bg-border/60 px-3 py-1 text-xs font-medium text-foreground/80">
          <HiOutlineBolt className="h-4 w-4 text-blue" />
          استپ فعلی: {stepBalance}
        </span>
      </div>

      {status === "success" ? (
        <div className="flex items-start gap-2 rounded-xl bg-sky/10 p-4 text-sm text-foreground">
          <HiOutlineCheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-blue" />
          <p>
            درخواست شما ثبت شد و برای بررسی به پنل مدیریت ارسال گردید. تا
            تأیید نهایی، همینجا وضعیتش رو می‌بینی.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex-1">
            <label htmlFor="target-step" className="mb-1.5 block text-xs text-muted">
              می‌خوام تا استپ چند رو داشته باشم؟
            </label>
            <input
              id="target-step"
              type="number"
              min={stepBalance + 1}
              value={targetStep}
              onChange={(event) => setTargetStep(event.target.value)}
              placeholder={`مثلاً ${stepBalance + 3}`}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none transition-colors duration-300 focus:border-blue"
            />
            {status === "error" && (
              <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
                <HiOutlineExclamationCircle className="h-3.5 w-3.5" />
                {errorMessage}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={status === "submitting"}
            className="rounded-xl bg-gradient-to-l from-navy via-blue to-sky px-6 py-2.5 text-sm font-medium text-white transition-opacity duration-300 hover:opacity-90 disabled:opacity-60 sm:mt-6"
          >
            {status === "submitting" ? "در حال ارسال..." : "ارسال درخواست"}
          </button>
        </form>
      )}
    </section>
  );
}
