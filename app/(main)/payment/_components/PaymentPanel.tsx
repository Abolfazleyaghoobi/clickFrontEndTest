"use client";

import { useState } from "react";
import { PRICE_PER_STEP_TOMAN } from "../_constants/steps";
import { submitStepPurchase } from "../_services/steps";
import { formatNumber } from "../_utils/steps";
import { LuArrowRight, LuLoader, LuLock, LuReceipt } from "react-icons/lu";
import CardNumberCopy from "./CardNumberCopy";
import ReceiptUpload from "./ReceiptUpload";

interface Props {
  count: number;
  onBack: () => void;
  onDone: () => void;
}

export default function PaymentPanel({ count, onBack, onDone }: Props) {
  const [receipt, setReceipt] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const amount = formatNumber(count * PRICE_PER_STEP_TOMAN);

  async function submit() {
    if (!receipt || isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await submitStepPurchase({ count, receipt });
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "ثبت پرداخت انجام نشد.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-border bg-white/[0.015] p-5 sm:p-7">
      <p className="text-sm leading-8 text-muted">
        <LuReceipt className="ml-1 inline text-blue" /> مبلغ <b className="text-base text-foreground">{amount} تومان</b> را به یکی از شماره کارت‌های زیر واریز کنید و
        عکس رسید را اینجا آپلود کنید، سپس روی «پرداخت نهایی» بزنید.
      </p>
      <div className="mt-4"><CardNumberCopy /></div>
      <div className="mt-4"><ReceiptUpload file={receipt} onChange={setReceipt} /></div>

      {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}

      <div className="mt-5 flex gap-3">
        <button type="button" onClick={onBack} disabled={isSubmitting}
          className="flex items-center gap-1.5 rounded-2xl border border-border px-5 py-3.5 text-sm font-semibold text-foreground disabled:opacity-40">
          <LuArrowRight /> بازگشت
        </button>
        <button type="button" onClick={submit} disabled={!receipt || isSubmitting}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-blue py-3.5 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
          {isSubmitting ? <><LuLoader className="animate-spin" /> در حال ثبت…</> : <><LuLock /> پرداخت نهایی</>}
        </button>
      </div>
    </div>
  );
}
