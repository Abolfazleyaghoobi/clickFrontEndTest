"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiArrowRight,
  FiCalendar,
  FiGlobe,
  FiImage,
  FiUser,
  FiX,
  FiMaximize2,
} from "react-icons/fi";

import {
  getNotificationDetail,
  getWelcomeNotificationDetail,
  markWelcomeNotificationAsRead,
  resolveNotificationImageUrl,
  WELCOME_NOTIFICATION_PREFIX,
} from "../_services/notification.service";

import type { NotificationDetail as NotificationDetailType } from "../types/notification.types";

interface Props {
  notificationId: string;
}

interface SelectedImage {
  src: string;
  alt: string;
}

function formatDate(value: string): string {
  if (!value) return "تاریخ نامشخص";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

export default function NotificationDetail({ notificationId }: Props) {
  const router = useRouter();

  const [notification, setNotification] =
    useState<NotificationDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;

    async function loadDetail() {
      try {
        let result: NotificationDetailType;

        if (notificationId.startsWith(WELCOME_NOTIFICATION_PREFIX)) {
          const userId = notificationId.slice(
            WELCOME_NOTIFICATION_PREFIX.length,
          );

          if (!userId) {
            throw new Error("شناسه اطلاعیه معتبر نیست.");
          }

          result = await Promise.resolve(
            getWelcomeNotificationDetail(userId),
          ).then((value) => {
            if (!value) {
              throw new Error("اطلاعیه خوش‌آمدگویی پیدا نشد.");
            }

            return value;
          });

          markWelcomeNotificationAsRead(userId);
        } else {
          result = await getNotificationDetail(notificationId);
        }

        if (!cancelled) {
          setNotification(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "دریافت جزئیات اطلاعیه ناموفق بود.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadDetail();

    return () => {
      cancelled = true;
    };
  }, [notificationId]);

  // Handle Escape key and prevent background scrolling.
  useEffect(() => {
    if (!selectedImage) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedImage(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedImage]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse space-y-5">
        <div className="h-8 w-40 rounded-lg bg-white/[0.06]" />
        <div className="h-52 rounded-3xl border border-white/[0.06] bg-white/[0.025]" />
        <div className="h-24 rounded-2xl bg-white/[0.04]" />
        <div className="h-40 rounded-2xl bg-white/[0.04]" />
      </div>
    );
  }

  if (error || !notification) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-red-400/15 bg-red-400/[0.07] text-red-400">
          <FiImage size={23} />
        </div>

        <h2 className="text-base font-bold text-foreground">
          نمایش اطلاعیه ممکن نیست
        </h2>

        <p className="mt-2 max-w-sm text-xs leading-7 text-muted">
          {error || "اطلاعیه موردنظر پیدا نشد."}
        </p>

        <button
          type="button"
          onClick={() => router.back()}
          className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-foreground transition-colors hover:bg-white/[0.08]"
        >
          بازگشت
        </button>
      </div>
    );
  }

  const isPublic = notification.audience_type === "all";
  const isWelcomeNotification = notification.id.startsWith(
    WELCOME_NOTIFICATION_PREFIX,
  );

  return (
    <>
      <article className="mx-auto max-w-3xl">
        <Link
          href="/notifications"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-muted transition-colors hover:text-sky"
        >
          <FiArrowRight size={16} />
          بازگشت به اطلاعیه‌ها
        </Link>

        <header className="relative mb-5 overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-7">
          <div className="pointer-events-none absolute -left-20 -top-24 size-64 rounded-full bg-sky/[0.08] blur-3xl" />

          <div className="relative">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              {/* <span className="inline-flex items-center gap-1.5 rounded-full border border-sky/20 bg-sky/10 px-3 py-1.5 text-[11px] font-semibold text-sky">
      {isPublic ? <FiGlobe size={12} /> : <FiUser size={12} />}
      {isPublic ? "اطلاعیه عمومی" : "اطلاعیه خصوصی"}
    </span> */}

              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-sky/15 bg-sky/10 text-sky">
                  <FiUser size={18} />
                </div>

                <div>
                  <p className="text-[10px] text-muted">ارسال‌کننده</p>
                  <p className="mt-1 text-xs font-bold text-foreground">
                    {notification.sender_name}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.035] px-3 py-1.5 text-[11px] text-muted">
                <FiCalendar size={12} />
                {formatDate(notification.created_at)}
              </span>
            </div>

            <h1 className="text-xl font-black leading-9 text-foreground sm:text-2xl sm:leading-10">
              {notification.title}
            </h1>
          </div>
        </header>

        <section className="overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.02] p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-sky" />
            <h2 className="text-sm font-bold text-foreground">متن اطلاعیه</h2>
          </div>

          {notification.content.length > 0 ? (
            <div className="space-y-5">
              {notification.content.map((block, index) => {
                if (block.type === "text") {
                  return (
                    <p
                      key={`text-${index}`}
                      className="whitespace-pre-wrap break-words text-sm leading-9 text-foreground/80"
                    >
                      {block.value}
                    </p>
                  );
                }

                // تصویر لوگوی اطلاعیه خوش‌آمدگویی از public خوانده می‌شود.
                const imageSrc = isWelcomeNotification
                  ? block.url
                  : resolveNotificationImageUrl(block.url);

                const imageAlt = block.alt || notification.title;

                return (
                  <figure key={`image-${index}`} className="overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedImage({
                          src: imageSrc,
                          alt: imageAlt,
                        })
                      }
                      aria-label="نمایش تمام‌صفحه تصویر"
                      className="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-white/[0.08] bg-black/[0.04] text-right"
                    >
                      <img
                        src={imageSrc}
                        alt={imageAlt}
                        loading="lazy"
                        className="mx-auto max-h-[600px] w-full object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                      />

                      <span className="absolute bottom-3 left-3 flex size-9 items-center justify-center rounded-xl border border-white/15 bg-black/55 text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover:opacity-100">
                        <FiMaximize2 size={16} />
                      </span>
                    </button>

                    {block.alt && (
                      <figcaption className="mt-2 text-center text-[11px] text-muted">
                        {block.alt}
                      </figcaption>
                    )}
                  </figure>
                );
              })}
            </div>
          ) : (
            <p className="text-sm leading-8 text-muted">
              محتوایی برای این اطلاعیه ثبت نشده است.
            </p>
          )}
        </section>

        <footer className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
          <span className="text-[11px] text-muted">کلیک یونیورس</span>
          <span className="text-[11px] text-emerald-400">
            اطلاعیه مشاهده شد
          </span>
        </footer>
      </article>

      {/* Fullscreen Image Viewer */}
      {selectedImage && (
        <div
          role="presentation"
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-3 backdrop-blur-xl animate-[viewerFadeIn_200ms_ease-out] sm:p-8"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="نمایش تمام‌صفحه تصویر"
            onClick={(event) => event.stopPropagation()}
            className="relative flex h-full w-full items-center justify-center"
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label="بستن تصویر"
              className="absolute right-2 top-2 z-10 flex size-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white shadow-xl backdrop-blur-xl transition-all duration-200 hover:rotate-90 hover:border-white/30 hover:bg-white/20 active:scale-90 sm:right-4 sm:top-4"
            >
              <FiX size={23} />
            </button>

            <img
              src={selectedImage.src}
              alt={selectedImage.alt}
              className="max-h-full max-w-full select-none object-contain drop-shadow-2xl animate-[viewerImageIn_250ms_ease-out]"
              draggable={false}
            />

            <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.08] px-4 py-2 text-[10px] text-white/65 backdrop-blur-md">
              برای بستن، روی فضای بیرون تصویر کلیک کنید یا Escape را بزنید
            </span>
          </div>
        </div>
      )}
    </>
  );
}
