"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FiArrowRight,
  FiCalendar,
  FiFileText,
  FiImage,
  FiUser,
  FiPhone,
  FiHash,
  FiMessageSquare,
  FiChevronDown,
  FiX,
  FiDownload,
} from "react-icons/fi";

import { getSubmission, reviewProject } from "../_services/submissions.service";
import MentorReviewActions from "../_components/MentorReviewActions";

import type {
  ProjectSubmission,
  ProjectStatus,
  ReviewProjectPayload,
} from "../_types/submission.types";

function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}

function formatDate(date?: string | null): string {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(parsedDate);
}

// Resolve relative upload paths using the backend origin.
function getAssetUrl(url?: string | null): string {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, "");

  if (!apiUrl) return url;

  return `${apiUrl}${url.startsWith("/") ? url : `/${url}`}`;
}

// Extract the original filename from the file URL.
function getFileName(url?: string | null): string {
  if (!url) return "فایل پروژه";

  try {
    const cleanUrl = url.split("?")[0];
    const fileName = cleanUrl.split("/").pop();

    return fileName ? decodeURIComponent(fileName) : "فایل پروژه";
  } catch {
    return "فایل پروژه";
  }
}

const statusLabels: Record<ProjectStatus, string> = {
  pending: "در انتظار بررسی",
  "under-review": "در حال بررسی",
  "needs-revision": "نیازمند اصلاح",
  approved: "تأیید شده",
};

const statusColors: Record<ProjectStatus, string> = {
  pending: "border-amber-300/30 bg-amber-400/10 text-amber-200",
  "under-review": "border-sky-300/30 bg-sky-400/10 text-sky-200",
  "needs-revision": "border-orange-300/30 bg-orange-400/10 text-orange-200",
  approved: "border-emerald-300/30 bg-emerald-400/10 text-emerald-200",
};

export default function SubmissionDetailPage() {
  const params = useParams<{ submissionId: string }>();
  const submissionId = params.submissionId;

  const [submission, setSubmission] = useState<ProjectSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const refreshSubmission = useCallback(async () => {
    const result = await getSubmission(submissionId);
    setSubmission(result);
    return result;
  }, [submissionId]);

  useEffect(() => {
    let isActive = true;

    getSubmission(submissionId)
      .then((result) => {
        if (isActive) {
          setSubmission(result);
        }
      })
      .catch((fetchError: unknown) => {
        console.error(fetchError);

        if (isActive) {
          setError("دریافت اطلاعات پروژه با خطا مواجه شد.");
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [submissionId]);

  // Close the image viewer with Escape and prevent background scrolling.
  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedImage(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedImage]);

  async function handleReview(data: ReviewProjectPayload): Promise<void> {
    try {
      setIsSubmitting(true);
      setError("");

      await reviewProject(submissionId, data);

      try {
        const updatedSubmission = await refreshSubmission();

        if (!updatedSubmission) {
          setError(
            "بررسی ثبت شد، اما اطلاعات پروژه پس از ثبت از سرور دریافت نشد.",
          );
        }
      } catch (refreshError) {
        console.error("Could not refresh submission:", refreshError);

        setError(
          "بررسی با موفقیت ثبت شد، اما دریافت تاریخچه جدید با خطا مواجه شد. صفحه را دوباره بارگذاری کنید.",
        );
      }
    } catch (reviewError: unknown) {
      console.error(reviewError);

      setError(
        reviewError instanceof Error
          ? reviewError.message
          : "ثبت نتیجه بررسی با خطا مواجه شد.",
      );

      throw reviewError;
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="size-9 animate-spin rounded-full border-4 border-blue-300/20 border-t-sky-400" />
      </div>
    );
  }

  if (error && !submission) {
    return (
      <div className="space-y-4 rounded-2xl border border-red-300/20 bg-red-400/10 p-6 text-center text-red-200">
        <p>{error}</p>

        <Link
          href="/admin/submissions"
          className="inline-flex items-center gap-2 text-sm text-sky-300 transition hover:text-sky-200"
        >
          <FiArrowRight />
          بازگشت به فهرست پروژه‌ها
        </Link>
      </div>
    );
  }

  if (!submission) return null;

  const status = submission.status;
  const attachments = submission.attachments ?? [];
  const reviews = submission.reviews ?? [];

  return (
    <>
      <div className="mx-auto w-full max-w-6xl space-y-6 pb-10 text-blue-50">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin/submissions"
              className="mb-3 inline-flex items-center gap-2 text-sm text-blue-200/70 transition hover:text-sky-300"
            >
              <FiArrowRight />
              بازگشت به فهرست پروژه‌ها
            </Link>

            <h1 className="text-xl font-bold text-white sm:text-2xl">
              جزئیات پروژه ارسالی
            </h1>

            <p className="mt-2 text-sm text-blue-200/60">
              بررسی و ثبت نتیجه پروژه دانشجو
            </p>
          </div>

          <span
            className={`rounded-xl border px-4 py-2 text-sm ${
              statusColors[status] ??
              "border-slate-300/20 bg-slate-400/10 text-slate-200"
            }`}
          >
            {statusLabels[status] ?? status}
          </span>
        </div>

        {/* Error message */}
        {error && (
          <div className="rounded-xl border border-red-300/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {/* Student information */}
        <section
          dir="rtl"
          className="overflow-hidden rounded-2xl border border-blue-300/15 bg-[#10213d]"
        >
          <div className="flex items-center gap-3 border-b border-blue-200/[0.08] px-5 py-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300">
              <FiUser size={19} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-white">اطلاعات دانشجو</h2>
              <p className="mt-1 text-[11px] text-blue-100/45">
                مشخصات و اطلاعات ثبت‌شده پروژه
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
            <div className="min-w-0 rounded-xl border border-blue-200/[0.07] bg-[#162b4a]/70 p-4 transition-colors hover:border-sky-300/20">
              <div className="mb-3 flex items-center gap-2 text-sky-300">
                <FiUser size={15} />
                <p className="text-[11px] text-blue-100/55">نام دانشجو</p>
              </div>

              <p className="truncate text-sm font-semibold text-blue-50">
                {submission.studentUsername || "کاربر"}
              </p>
            </div>

            <div className="min-w-0 rounded-xl border border-blue-200/[0.07] bg-[#162b4a]/70 p-4 transition-colors hover:border-sky-300/20">
              <div className="mb-3 flex items-center gap-2 text-sky-300">
                <FiHash size={15} />
                <p className="text-[11px] text-blue-100/55">شناسه پروژه</p>
              </div>

              <p className="text-sm font-semibold tabular-nums text-blue-50">
                {toPersianDigits(submission.id)}
              </p>
            </div>

            <div className="min-w-0 rounded-xl border border-blue-200/[0.07] bg-[#162b4a]/70 p-4 transition-colors hover:border-sky-300/20">
              <div className="mb-3 flex items-center gap-2 text-sky-300">
                <FiPhone size={15} />
                <p className="text-[11px] text-blue-100/55">شماره تماس</p>
              </div>

              <p
                dir="ltr"
                className="text-right text-sm font-semibold text-blue-50"
              >
                {submission.studentPhone || "ثبت نشده"}
              </p>
            </div>

            <div className="min-w-0 rounded-xl border border-blue-200/[0.07] bg-[#162b4a]/70 p-4 transition-colors hover:border-sky-300/20">
              <div className="mb-3 flex items-center gap-2 text-sky-300">
                <FiCalendar size={15} />
                <p className="text-[11px] text-blue-100/55">تاریخ ارسال</p>
              </div>

              <p className="text-sm font-semibold text-blue-50">
                {formatDate(submission.createdAt)}
              </p>
            </div>
          </div>
        </section>

        {/* Project file */}
        <section
          dir="rtl"
          className="rounded-2xl border border-blue-300/20 bg-[#10213d] p-5"
        >
          <div className="mb-5 flex items-center gap-2">
            <FiFileText className="text-sky-300" />
            <h2 className="font-semibold text-white">فایل پروژه</h2>
          </div>

          {submission.file?.url ? (
            <div className="flex flex-col gap-4 rounded-xl border border-blue-200/10 bg-[#162b4a]/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300">
                  <FiFileText size={23} />
                </div>

                <div className="min-w-0">
                  <p
                    dir="ltr"
                    title={getFileName(submission.file.url)}
                    className="truncate text-sm font-semibold text-white"
                  >
                    {getFileName(submission.file.url)}
                  </p>

                  <p className="mt-1 text-xs text-blue-200/50">
                    فایل ارسالی دانشجو
                  </p>
                </div>
              </div>

              <a
                href={getAssetUrl(submission.file.url)}
                download={getFileName(submission.file.url)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-sky-300/30 bg-sky-400/10 px-5 py-3 text-sm font-medium text-sky-200 transition hover:border-sky-300/60 hover:bg-sky-400/20"
              >
                <FiDownload size={17} />
                دانلود فایل
              </a>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-blue-300/20 px-4 py-6 text-center text-sm text-blue-200/50">
              فایلی برای این پروژه ثبت نشده است.
            </p>
          )}
        </section>

        {/* Project attachments */}
        <section
          dir="rtl"
          className="rounded-2xl border border-blue-300/20 bg-[#10213d] p-5"
        >
          <div className="mb-5 flex items-center gap-2">
            <FiImage className="text-sky-300" />
            <h2 className="font-semibold text-white">
              تصاویر پیوست پروژه و بررسی‌ها
            </h2>
          </div>

          {attachments.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {attachments.map((attachment) => {
                const imageUrl = getAssetUrl(attachment.url);

                return (
                  <button
                    key={attachment.id}
                    type="button"
                    onClick={() => setSelectedImage(imageUrl)}
                    className="group overflow-hidden rounded-xl border border-blue-300/20 bg-[#152b4c] text-right transition hover:border-sky-300/60"
                  >
                    <img
                      src={imageUrl}
                      alt="تصویر پیوست پروژه"
                      className="aspect-square w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />

                    <p className="truncate px-2 py-2 text-center text-[11px] text-blue-200/60">
                      مشاهده تصویر
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-blue-300/20 bg-[#152b4c]/50 px-4 py-6 text-center text-sm text-blue-200/50">
              هنوز تصویری برای این پروژه ثبت نشده است.
            </p>
          )}
        </section>

        {/* Admin review history */}
        <section
          dir="rtl"
          className="min-w-0 overflow-hidden rounded-2xl border border-blue-300/20 bg-[#10213d] p-3 sm:p-5"
        >
          <div className="mb-4 flex items-center gap-3 sm:mb-5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300">
              <FiMessageSquare size={17} />
            </div>

            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white sm:text-base">
                تاریخچه بررسی ادمین‌ها
              </h2>
              <p className="mt-1 text-[11px] text-blue-100/45 sm:text-xs">
                سوابق بررسی و بازخوردهای ثبت‌شده
              </p>
            </div>

            <span className="mr-auto flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg bg-sky-400/10 px-2 text-xs font-semibold text-sky-300">
              {toPersianDigits(reviews.length)}
            </span>
          </div>

          {reviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-blue-300/20 bg-[#152b4c]/40 px-4 py-8 text-center">
              <FiMessageSquare className="mx-auto mb-3 text-2xl text-slate-500" />
              <p className="text-sm text-slate-400">
                هنوز بررسی‌ای ثبت نشده است.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((review, index) => (
                <details
                  key={review.id}
                  className="group min-w-0 overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b1930] transition-colors open:border-sky-300/20"
                >
                  <summary className="flex min-w-0 cursor-pointer list-none flex-col gap-3 p-3 marker:hidden sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4 [&::-webkit-details-marker]:hidden">
                    {/* Admin information */}
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-sky-300/10 bg-sky-400/10 text-sky-300">
                        <FiUser size={17} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                          {review.adminName || "ادمین"}
                        </p>

                        <p className="mt-1 text-[11px] text-slate-400">
                          بررسی شماره {toPersianDigits(reviews.length - index)}
                          {review.createdAt && (
                            <span className="mx-1.5 text-slate-600">•</span>
                          )}
                          {review.createdAt && formatDate(review.createdAt)}
                        </p>
                      </div>

                      <FiChevronDown className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180 sm:hidden" />
                    </div>

                    {/* Status and rating */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 sm:justify-end sm:border-0 sm:pt-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-lg border px-2.5 py-1.5 text-[11px] ${
                            statusColors[review.status] ??
                            "border-slate-300/10 bg-slate-500/10 text-slate-300"
                          }`}
                        >
                          {statusLabels[review.status] ?? review.status}
                        </span>

                        {review.rating !== null &&
                          review.rating !== undefined && (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-amber-300/10 bg-amber-400/10 px-2.5 py-1.5 text-xs font-medium text-amber-300">
                              <span>★</span>
                              {toPersianDigits(review.rating)}
                            </span>
                          )}
                      </div>

                      <FiChevronDown className="hidden size-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180 sm:block" />
                    </div>
                  </summary>

                  {/* Review details */}
                  <div className="min-w-0 border-t border-white/[0.08] p-3 sm:p-4">
                    <div className="grid grid-cols-2 gap-2 sm:gap-3">
                      <div className="min-w-0 rounded-lg border border-white/[0.06] bg-white/[0.025] p-3">
                        <span className="text-[10px] text-slate-400 sm:text-xs">
                          نام ادمین
                        </span>
                        <p className="mt-1 truncate text-xs font-medium text-slate-200 sm:text-sm">
                          {review.adminName || "نامشخص"}
                        </p>
                      </div>

                      <div className="min-w-0 rounded-lg border border-white/[0.06] bg-white/[0.025] p-3">
                        <span className="text-[10px] text-slate-400 sm:text-xs">
                          نمره
                        </span>
                        <p className="mt-1 text-xs font-medium text-slate-200 sm:text-sm">
                          {review.rating !== null && review.rating !== undefined
                            ? toPersianDigits(review.rating)
                            : "ثبت نشده"}
                        </p>
                      </div>

                      <div className="col-span-2 min-w-0 rounded-lg border border-white/[0.06] bg-white/[0.025] p-3 sm:col-span-1">
                        <span className="text-[10px] text-slate-400 sm:text-xs">
                          تاریخ بررسی
                        </span>
                        <p className="mt-1 break-words text-xs text-slate-200 sm:text-sm">
                          {formatDate(review.createdAt)}
                        </p>
                      </div>

                      <div className="col-span-2 min-w-0 rounded-lg border border-white/[0.06] bg-white/[0.025] p-3 sm:col-span-1">
                        <span className="text-[10px] text-slate-400 sm:text-xs">
                          وضعیت
                        </span>
                        <p className="mt-1 text-xs text-slate-200 sm:text-sm">
                          {statusLabels[review.status] ?? review.status}
                        </p>
                      </div>
                    </div>

                    {/* Admin message */}
                    {review.adminMessage && (
                      <div className="mt-3 min-w-0 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 sm:p-4">
                        <div className="mb-2 flex items-center gap-2">
                          <FiMessageSquare
                            className="shrink-0 text-sky-300"
                            size={14}
                          />
                          <p className="text-xs font-medium text-slate-300">
                            نظر ادمین
                          </p>
                        </div>

                        <p className="break-words whitespace-pre-wrap text-xs leading-7 text-slate-300 sm:text-sm">
                          {review.adminMessage}
                        </p>
                      </div>
                    )}

                    {/* Review attachments */}
                    {review.attachments?.length > 0 && (
                      <div className="mt-4 min-w-0">
                        <div className="mb-3 flex items-center gap-2">
                          <FiImage className="text-sky-300" size={14} />
                          <p className="text-xs font-medium text-slate-300">
                            تصاویر پیوست
                          </p>

                          <span className="text-[10px] text-slate-500">
                            ({toPersianDigits(review.attachments.length)})
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
                          {review.attachments.map((attachment) => {
                            const imageUrl = getAssetUrl(attachment.url);

                            return (
                              <button
                                key={attachment.id}
                                type="button"
                                onClick={() => setSelectedImage(imageUrl)}
                                aria-label="مشاهده تصویر پیوست"
                                className="group min-w-0 overflow-hidden rounded-lg border border-white/10 bg-[#152b4c] transition hover:border-sky-300/50"
                              >
                                <img
                                  src={imageUrl}
                                  alt="تصویر پیوست بررسی"
                                  loading="lazy"
                                  className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </details>
              ))}
            </div>
          )}
        </section>

        {/* Review actions */}
        <MentorReviewActions
          currentStatus={status}
          isSubmitting={isSubmitting}
          onSubmit={handleReview}
        />
      </div>

      {/* Image viewer */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setSelectedImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="نمایش تصویر"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            aria-label="بستن تصویر"
            className="absolute left-4 top-4 z-[101] flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-red-300/40 hover:bg-red-500/80"
          >
            <FiX size={23} />
          </button>

          {/* Full image */}
          <img
            src={selectedImage}
            alt="تصویر بزرگ‌شده"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] max-w-full rounded-lg object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  );
}
