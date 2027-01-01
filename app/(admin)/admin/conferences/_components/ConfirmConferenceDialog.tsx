"use client";

import { useState } from "react";
import { FiCheckCircle, FiX, FiMessageSquare } from "react-icons/fi";

type Props = {
  open: boolean;
  studentName: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm: (message: string) => Promise<void> | void;
};

export default function ConfirmConferenceDialog({
  open,
  studentName,
  loading = false,
  onClose,
  onConfirm,
}: Props) {
  const [message, setMessage] = useState("");

  if (!open) return null;

  async function handleConfirm() {
    await onConfirm(message.trim());
    setMessage("");
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onClose();
      }}
    >
      <div
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-conference-title"
        className="my-auto w-full max-w-md rounded-3xl border border-white/10 bg-[#192943] p-5 shadow-2xl shadow-black/30 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-400">
              <FiCheckCircle size={24} />
            </div>

            <div>
              <h2
                id="confirm-conference-title"
                className="font-bold text-white"
              >
                تأیید کنفرانس
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                بررسی نهایی ارسال دانشجو
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="بستن"
          >
            <FiX size={19} />
          </button>
        </div>

        <p className="mt-5 text-sm leading-7 text-slate-300">
          آیا از تأیید کنفرانس{" "}
          <span className="font-semibold text-white">{studentName}</span> مطمئن
          هستی؟
        </p>

        <label className="mt-5 flex items-center gap-2 text-sm font-medium text-slate-200">
          <FiMessageSquare size={16} className="text-blue-400" />
          پیام برای دانشجو
          <span className="text-xs font-normal text-slate-500">(اختیاری)</span>
        </label>

        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={3}
          placeholder="مثلاً: کنفرانس شما تأیید شد. خسته نباشید!"
          className="mt-2 w-full resize-y rounded-2xl border border-white/10 bg-[#101B32] p-3 text-sm leading-7 text-white outline-none placeholder:text-slate-500 focus:border-blue-400/60"
        />

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-300 transition hover:bg-white/[0.06] disabled:opacity-50"
          >
            انصراف
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-[#071A16] transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiCheckCircle size={17} />
            {loading ? "در حال تأیید..." : "تأیید کنفرانس"}
          </button>
        </div>
      </div>
    </div>
  );
}
