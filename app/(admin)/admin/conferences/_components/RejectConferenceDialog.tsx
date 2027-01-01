"use client";

import { useState } from "react";
import {
  FiAlertTriangle,
  FiImage,
  FiPlus,
  FiTrash2,
  FiUpload,
  FiX,
} from "react-icons/fi";
import type { RejectConferencePayload } from "../_types/conference.types";

type DraftIssue = {
  key: string;
  title: string;
  description: string;
  images: File[];
};

const newIssue = (): DraftIssue => ({
  key: `${Date.now()}-${Math.random()}`,
  title: "",
  description: "",
  images: [],
});

export default function RejectConferenceDialog({
  studentName,
  busy,
  onClose,
  onSubmit,
}: {
  studentName: string;
  busy: boolean;
  onClose: () => void;
  onSubmit: (payload: RejectConferencePayload) => Promise<void>;
}) {
  const [issues, setIssues] = useState<DraftIssue[]>([newIssue()]);
  const [generalFeedback, setGeneralFeedback] = useState("");
  const [error, setError] = useState("");

  const updateIssue = (key: string, patch: Partial<DraftIssue>) => {
    setIssues((current) =>
      current.map((issue) =>
        issue.key === key ? { ...issue, ...patch } : issue,
      ),
    );
  };

  const submit = async () => {
    if (!issues.length) {
      setError("برای رد کنفرانس باید حداقل یک ایراد ثبت کنی.");
      return;
    }

    const invalid = issues.some(
      (issue) => !issue.title.trim() || !issue.description.trim(),
    );

    if (invalid) {
      setError("برای هر ایراد، عنوان و توضیح را کامل کن.");
      return;
    }

    setError("");

    try {
      await onSubmit({
        score: 0,
        issues: issues.map(({ title, description, images }) => ({
          title: title.trim(),
          description: description.trim(),
          images,
        })),
        generalFeedback: generalFeedback.trim(),
      });
    } catch {
      setError("ثبت رد کنفرانس با خطا مواجه شد. دوباره تلاش کن.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reject-title"
        dir="rtl"
        className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#0b1220] p-5 shadow-2xl sm:rounded-3xl sm:p-6"
      >
        <header className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-rose-400/10 text-rose-300">
              <FiAlertTriangle size={20} />
            </div>

            <div>
              <h2 id="reject-title" className="text-lg font-bold text-white">
                رد کنفرانس ارسالی
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                برای {studentName}؛ ایرادها واضح و قابل اصلاح باشند.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="بستن"
            className="rounded-xl p-2 text-slate-400 hover:bg-white/5 hover:text-white disabled:opacity-40"
          >
            <FiX />
          </button>
        </header>

        <div className="space-y-4">
          {issues.map((issue, index) => (
            <section
              key={issue.key}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200">
                  ایراد {index + 1}
                </h3>

                {issues.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setIssues((all) =>
                        all.filter((item) => item.key !== issue.key),
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200"
                  >
                    <FiTrash2 />
                    حذف ایراد
                  </button>
                )}
              </div>

              <label className="mb-1.5 block text-xs text-slate-400">
                عنوان ایراد <span className="text-rose-300">*</span>
              </label>

              <input
                value={issue.title}
                onChange={(event) =>
                  updateIssue(issue.key, { title: event.target.value })
                }
                maxLength={100}
                placeholder="مثلاً: توضیح ناقص مفهوم closure"
                className="mb-3 w-full rounded-xl border border-white/10 bg-[#080e18] px-3.5 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-sky-400/60"
              />

              <label className="mb-1.5 block text-xs text-slate-400">
                توضیح و راه اصلاح <span className="text-rose-300">*</span>
              </label>

              <textarea
                value={issue.description}
                onChange={(event) =>
                  updateIssue(issue.key, {
                    description: event.target.value,
                  })
                }
                rows={3}
                maxLength={1500}
                placeholder="دقیق بنویس چه چیزی مشکل دارد و دانشجو چطور اصلاحش کند..."
                className="w-full resize-y rounded-xl border border-white/10 bg-[#080e18] px-3.5 py-3 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:border-sky-400/60"
              />

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/15 px-3 py-2 text-xs text-slate-300 transition hover:border-sky-400/50 hover:text-sky-200">
                  <FiImage />
                  پیوست تصویر
                  <FiUpload />
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(event) => {
                      const files = Array.from(event.target.files ?? []);
                      const valid = files.filter(
                        (file) => file.size <= 5 * 1024 * 1024,
                      );

                      updateIssue(issue.key, {
                        images: [...issue.images, ...valid],
                      });

                      event.target.value = "";
                    }}
                  />
                </label>

                <span className="text-[11px] text-slate-500">
                  اختیاری · هر تصویر حداکثر ۵ مگابایت
                </span>
              </div>

              {issue.images.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {issue.images.map((file, fileIndex) => (
                    <li
                      key={`${file.name}-${fileIndex}`}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.035] px-3 py-2 text-xs text-slate-300"
                    >
                      <span className="truncate">{file.name}</span>

                      <button
                        type="button"
                        onClick={() =>
                          updateIssue(issue.key, {
                            images: issue.images.filter(
                              (_, i) => i !== fileIndex,
                            ),
                          })
                        }
                        className="text-slate-500 hover:text-rose-300"
                        aria-label="حذف تصویر"
                      >
                        <FiX />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <button
            type="button"
            onClick={() => setIssues((current) => [...current, newIssue()])}
            className="inline-flex items-center gap-2 rounded-xl border border-dashed border-sky-400/30 px-3.5 py-2.5 text-sm text-sky-300 transition hover:bg-sky-400/5"
          >
            <FiPlus />
            افزودن ایراد دیگر
          </button>

          <div>
            <label className="mb-1.5 block text-xs text-slate-400">
              پیام کلی به دانشجو{" "}
              <span className="text-slate-600">(اختیاری)</span>
            </label>

            <textarea
              value={generalFeedback}
              onChange={(event) => setGeneralFeedback(event.target.value)}
              rows={2}
              maxLength={1000}
              placeholder="مثلاً: بعد از اصلاح موارد بالا، دوباره ارسال کن."
              className="w-full rounded-xl border border-white/10 bg-[#080e18] px-3.5 py-3 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:border-sky-400/60"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose-400/20 bg-rose-400/5 px-3 py-2 text-sm text-rose-300"
            >
              {error}
            </p>
          )}
        </div>

        <footer className="mt-5 flex flex-col-reverse gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-50"
          >
            انصراف
          </button>

          <button
            type="button"
            onClick={submit}
            disabled={busy}
            className="rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:cursor-wait disabled:opacity-60"
          >
            {busy ? "در حال ثبت..." : "ثبت رد و ارسال ایرادها"}
          </button>
        </footer>
      </div>
    </div>
  );
}
