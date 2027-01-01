"use client";

import { useEffect, useRef, useState } from "react";
import {
  FiCheck,
  FiX,
  FiUploadCloud,
  FiTrash2,
  FiAlertCircle,
  FiStar,
  FiRefreshCw,
} from "react-icons/fi";

import type { ProjectStatus } from "../_types/submission.types";

type ReviewStatus = "approved" | "needs-revision";

type Props = {
  currentStatus: ProjectStatus;
  isSubmitting: boolean;
  onSubmit: (data: {
    status: ReviewStatus;
    rating: number;
    adminMessage: string;
    images: File[];
  }) => Promise<void>;
};

function toPersianDigits(value: string | number) {
  return String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}

const statusConfig = {
  approved: {
    title: "تأیید پروژه",
    description: "پروژه مورد تأیید است و می‌توانید نتیجه را ثبت کنید.",
    button: "تأیید و ثبت نتیجه",
  },
  "needs-revision": {
    title: "درخواست اصلاح",
    description: "موارد موردنیاز برای اصلاح را برای دانشجو بنویسید.",
    button: "ثبت درخواست اصلاح",
  },
};

export default function MentorReviewActions({
  currentStatus,
  isSubmitting,
  onSubmit,
}: Props) {
  const [modalStatus, setModalStatus] = useState<ReviewStatus | null>(null);
  const [rating, setRating] = useState(8);
  const [message, setMessage] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [previews, setPreviews] = useState<string[]>([]);

  const previewUrls = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.current = [];
    };
  }, []);

  const clearPreviews = () => {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrls.current = [];
    setPreviews([]);
  };

  const openModal = (status: ReviewStatus) => {
    clearPreviews();

    setModalStatus(status);
    setRating(status === "approved" ? 10 : 9);
    setMessage("");
    setImages([]);
    setError("");
  };

  const closeModal = () => {
    if (isSubmitting) return;

    clearPreviews();
    setModalStatus(null);
    setImages([]);
    setMessage("");
    setError("");
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const selected = Array.from(files);

    const invalidFiles = selected.filter(
      (file) =>
        file.type !== "image/webp" ||
        !file.name.toLowerCase().endsWith(".webp"),
    );

    if (invalidFiles.length > 0) {
      setError("فقط تصاویر با فرمت WebP قابل انتخاب هستند.");
      return;
    }

    if (images.length + selected.length > 10) {
      setError("حداکثر می‌توانید ۱۰ تصویر انتخاب کنید.");
      return;
    }

    const newPreviews = selected.map((file) => {
      const url = URL.createObjectURL(file);
      previewUrls.current.push(url);
      return url;
    });

    setImages((previous) => [...previous, ...selected]);
    setPreviews((previous) => [...previous, ...newPreviews]);
    setError("");
  };

  const removeImage = (index: number) => {
    const preview = previews[index];

    if (preview) {
      URL.revokeObjectURL(preview);

      previewUrls.current = previewUrls.current.filter(
        (url) => url !== preview,
      );
    }

    setImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );

    setPreviews((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );

    setError("");
  };

  const handleSubmit = async () => {
    if (!modalStatus || isSubmitting) return;

    if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
      setError("امتیاز باید بین ۱ تا ۱۰ باشد.");
      return;
    }

    if (rating !== 10 && !message.trim()) {
      setError("برای درخواست اصلاح، توضیحات را وارد کنید.");
      return;
    }

    try {
      setError("");

      await onSubmit({
        status: rating === 10 ? "approved" : "needs-revision",
        rating,
        adminMessage: message.trim(),
        images,
      });

      clearPreviews();
      setModalStatus(null);
      setImages([]);
      setMessage("");
    } catch (submitError) {
      console.error("PROJECT REVIEW API ERROR:", submitError);

      setError(
        submitError instanceof Error
          ? submitError.message
          : "خطای نامشخصی هنگام ثبت اطلاعات رخ داد.",
      );
    }
  };

  const effectiveStatus: ReviewStatus =
    rating === 10 ? "approved" : "needs-revision";

  const isApproved = effectiveStatus === "approved";
  const config = modalStatus ? statusConfig[effectiveStatus] : null;

  const hasPreviousReview =
    currentStatus === "approved" || currentStatus === "needs-revision";

  return (
    <>
      <section
        dir="rtl"
        className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101c30]"
      >
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">ارزیابی پروژه</h3>
              <p className="mt-1 text-xs leading-6 text-slate-400">
                نتیجه بررسی و امتیاز دانشجو را ثبت کنید.
              </p>
            </div>
          </div>

          {hasPreviousReview && (
            <span
              className={`inline-flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-[11px] font-medium ${
                currentStatus === "approved"
                  ? "bg-emerald-400/10 text-emerald-300"
                  : "bg-amber-400/10 text-amber-300"
              }`}
            >
              <span className="size-1.5 rounded-full bg-current" />
              {currentStatus === "approved" ? "تأیید شده" : "نیازمند اصلاح"}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-white/[0.07] p-5 sm:grid-cols-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => openModal("approved")}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-500 px-4 text-sm font-semibold text-white transition-all hover:bg-blue-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiCheck size={18} />
            تأیید پروژه
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => openModal("needs-revision")}
            className="flex h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-slate-200 transition-all hover:border-amber-300/30 hover:bg-amber-400/[0.07] hover:text-amber-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiRefreshCw size={17} />
            درخواست اصلاح
          </button>
        </div>

        {hasPreviousReview && (
          <div className="border-t border-white/[0.07] px-5 py-3">
            <p className="text-[11px] leading-6 text-slate-500">
              نتیجه قبلی ثبت شده است. در صورت نیاز می‌توانید ارزیابی جدیدی ثبت
              کنید.
            </p>
          </div>
        )}
      </section>

      {modalStatus && config && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#050b16]/80 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            dir="rtl"
            className="flex max-h-[92vh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#101c30] shadow-[0_24px_100px_rgba(0,0,0,0.5)]"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-white/[0.08] px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-sm font-bold text-white">{config.title}</h2>
                <p className="mt-1 text-[11px] text-slate-400">
                  اطلاعات ارزیابی را تکمیل کنید.
                </p>
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={closeModal}
                aria-label="بستن پنجره"
                className="flex size-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-white disabled:opacity-40"
              >
                <FiX size={19} />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
              <p className="text-xs leading-6 text-slate-400">
                {config.description}
              </p>

              <div>
                <div className="mb-4 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-200">
                    امتیازدهی به پروژه
                  </label>

                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold tabular-nums text-blue-400">
                      {toPersianDigits(rating)}
                    </span>
                    <span className="text-xs text-slate-500">از ۱۰</span>
                  </div>
                </div>

                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={rating}
                  disabled={isSubmitting}
                  onChange={(event) => setRating(Number(event.target.value))}
                  aria-label="امتیاز پروژه"
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-blue-400 disabled:cursor-not-allowed"
                  style={{
                    background: `linear-gradient(to left, #3b82f6 ${
                      ((rating - 1) / 9) * 100
                    }%, #29384d ${((rating - 1) / 9) * 100}%)`,
                  }}
                />

                <div className="mt-3 flex justify-between text-[10px] text-slate-500">
                  <span>۱۰ · عالی</span>
                  <span>۱ · ضعیف</span>
                </div>
              </div>

              <div className="h-px bg-white/[0.07]" />

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-200">
                    توضیحات ارزیابی
                    {modalStatus === "needs-revision" && (
                      <span className="mr-1 text-rose-400">*</span>
                    )}
                  </label>

                  <span className="text-[10px] text-slate-500">
                    {toPersianDigits(message.length)} کاراکتر
                  </span>
                </div>

                <textarea
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value);
                    if (error) setError("");
                  }}
                  disabled={isSubmitting}
                  rows={4}
                  placeholder={
                    isApproved
                      ? "نظر خود را درباره کیفیت پروژه بنویسید..."
                      : "مواردی که دانشجو باید اصلاح کند را دقیق توضیح دهید..."
                  }
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#0b1628] px-4 py-3 text-sm leading-7 text-slate-100 outline-none transition-colors placeholder:text-slate-600 focus:border-blue-400/60 disabled:opacity-50"
                />
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-200">
                    تصاویر پیوست
                  </label>

                  <span className="text-[10px] text-slate-500">
                    {toPersianDigits(images.length)} / ۱۰
                  </span>
                </div>

                <label
                  className={`flex min-h-[112px] flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.025] px-4 py-5 text-center transition-colors ${
                    images.length >= 10 || isSubmitting
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer hover:border-blue-400/50 hover:bg-blue-500/[0.04]"
                  }`}
                >
                  <div className="mb-2 flex size-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                    <FiUploadCloud size={19} />
                  </div>

                  <span className="text-xs font-medium text-slate-200">
                    برای انتخاب تصاویر کلیک کنید
                  </span>

                  <span className="mt-1.5 text-[10px] text-slate-500">
                    فرمت WebP · حداکثر ۱۰ تصویر
                  </span>

                  <input
                    type="file"
                    accept=".webp,image/webp"
                    multiple
                    disabled={images.length >= 10 || isSubmitting}
                    className="hidden"
                    onChange={(event) => {
                      handleFiles(event.target.files);
                      event.target.value = "";
                    }}
                  />
                </label>

                {images.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {images.map((image, index) => (
                      <div
                        key={`${image.name}-${index}`}
                        className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5"
                      >
                        <img
                          src={previews[index]}
                          alt={image.name}
                          className="size-11 shrink-0 rounded-lg bg-white/5 object-cover"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs text-slate-200">
                            {image.name}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-500">
                            {(image.size / 1024).toFixed(0)} KB
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => removeImage(index)}
                          aria-label="حذف تصویر"
                          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-400/10 hover:text-rose-300 disabled:opacity-40"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] p-3.5"
                >
                  <FiAlertCircle
                    size={17}
                    className="mt-0.5 shrink-0 text-rose-400"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-rose-300">
                      ثبت ارزیابی ناموفق بود
                    </p>
                    <p className="mt-1 break-words text-xs leading-6 text-rose-200/80">
                      {error}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-white/[0.08] bg-[#0d192b] p-4 sm:px-6">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={closeModal}
                className="flex h-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                انصراف
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmit}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-500 px-4 text-xs font-bold text-white transition-colors hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    <span>در حال ارسال...</span>
                  </>
                ) : (
                  <>
                    <FiCheck size={16} />
                    <span>{config.button}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
