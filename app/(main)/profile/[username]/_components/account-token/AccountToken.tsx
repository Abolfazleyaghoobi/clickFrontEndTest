"use client";

import { useState } from "react";
import {
  FiCopy,
  FiCheck,
  FiKey,
  FiShield,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";

interface AccountTokenProps {
  token: string;
}

export default function AccountToken({ token }: AccountTokenProps) {
  const [copied, setCopied] = useState(false);
  const [visible, setVisible] = useState(false);

  const maskedToken = `${token.slice(0, 2)}${"*".repeat(
    Math.max(0, token.length - 4),
  )}${token.slice(-2)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-navy/50">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-4 sm:px-5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue/20 bg-blue/10 text-blue">
          <FiKey className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-foreground sm:text-base">
            توکن اتصال حساب
          </h2>
          <p className="mt-1 text-xs text-muted">
            برای اتصال حساب به سرویس‌های دیگر
          </p>
        </div>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <p className="text-sm leading-7 text-muted">
          با استفاده از این توکن می‌توانید حساب خود را به سرویس‌هایی مثل ربات
          تلگرام متصل کنید تا اطلاعات موردنیاز حساب شما شناسایی و ثبت شوند.
        </p>

        {/* Token */}
        <div className="flex min-w-0 items-center gap-2 rounded-xl border border-border bg-black/30 p-2">
          <code
            dir="ltr"
            className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap px-2 py-2 text-left text-xs text-blue-300 sm:text-sm"
          >
            {visible ? token : maskedToken}
          </code>

          {/* Show / Hide */}
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-label={visible ? "مخفی کردن توکن" : "نمایش توکن"}
            title={visible ? "مخفی کردن توکن" : "نمایش توکن"}
            className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-white/5 hover:text-white active:scale-95"
          >
            {visible ? (
              <FiEyeOff className="size-4" />
            ) : (
              <FiEye className="size-4" />
            )}
          </button>

          {/* Copy */}
          <button
            type="button"
            onClick={handleCopy}
            className={`
              inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2
              rounded-lg px-3 text-xs font-medium
              transition-all duration-200 active:scale-95
              ${
                copied
                  ? "bg-green-500/10 text-green-400"
                  : "bg-blue/10 text-blue hover:bg-blue/20"
              }
            `}
          >
            {copied ? (
              <>
                <FiCheck className="size-4" />
                کپی شد
              </>
            ) : (
              <>
                <FiCopy className="size-4" />
                کپی توکن
              </>
            )}
          </button>
        </div>

        {/* Security Notice */}
        <div className="flex gap-3 rounded-xl border border-amber-500/15 bg-amber-500/[0.04] p-3">
          <FiShield className="mt-0.5 size-4 shrink-0 text-amber-400" />

          <div className="space-y-1">
            <p className="text-xs font-medium text-amber-400">نکات امنیتی</p>
            <p className="text-xs leading-6 text-muted">
              این توکن را در اختیار افراد یا سرویس‌های غیرقابل اعتماد قرار
              ندهید.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
