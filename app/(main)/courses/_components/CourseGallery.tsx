
"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { toFa } from "../_utils/course.utils";

type Props = {
  images: string[];
  title: string;
};

export default function CourseGallery({ images, title }: Props) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const total = images.length;

  const go = useCallback(
    (step: number) => {
      if (total <= 1) return;
      setIndex((current) => (current + step + total) % total);
    },
    [total],
  );

  // Handle keyboard navigation and scroll locking
  useEffect(() => {
    if (!lightbox) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(false);
      if (event.key === "ArrowRight") go(-1);
      if (event.key === "ArrowLeft") go(1);
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox, go]);

  if (total === 0) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-gradient-to-br from-blue/15 to-sky/5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(56,189,248,0.08),transparent_60%)]" />
      </div>
    );
  }

  const currentIndex = index % total;

  return (
    <div>
      {/* Main image */}
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-white/[0.03]">
        <img
          key={images[currentIndex]}
          src={images[currentIndex]}
          alt={`${title} - تصویر ${currentIndex + 1}`}
          loading="eager"
          decoding="async"
          draggable={false}
          className="absolute inset-0 size-full object-cover"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        <button
          type="button"
          onClick={() => setLightbox(true)}
          aria-label="نمایش تصویر در اندازه کامل"
          className="absolute inset-0 z-[1] cursor-zoom-in"
        />

        <span className="pointer-events-none absolute right-2 top-2 z-[2] flex size-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md">
          <Maximize2 className="size-4" />
        </span>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="تصویر قبلی"
              className="absolute right-2 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition hover:bg-black/70 active:scale-95"
            >
              <ChevronRight className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => go(1)}
              aria-label="تصویر بعدی"
              className="absolute left-2 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition hover:bg-black/70 active:scale-95"
            >
              <ChevronLeft className="size-4" />
            </button>

            <span className="pointer-events-none absolute bottom-2 left-2 z-[2] rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] text-white backdrop-blur-md">
              {toFa(currentIndex + 1)} / {toFa(total)}
            </span>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {total > 1 && (
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {images.slice(0, 4).map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`نمایش تصویر ${i + 1}`}
              aria-current={i === currentIndex}
              className={`relative aspect-video overflow-hidden rounded-lg border transition ${
                i === currentIndex
                  ? "border-sky opacity-100"
                  : "border-white/[0.07] opacity-50 hover:opacity-100"
              }`}
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
                className="absolute inset-0 size-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={() => setLightbox(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightbox(false)}
              aria-label="بستن"
              className="absolute left-4 top-4 z-20 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
            >
              <X className="size-5" />
            </button>

            <div className="pointer-events-none relative h-[82dvh] w-[94vw] max-w-6xl">
              <img
                key={images[currentIndex]}
                src={images[currentIndex]}
                alt={`${title} - تصویر ${currentIndex + 1}`}
                decoding="async"
                draggable={false}
                className="absolute inset-0 size-full object-contain"
              />
            </div>

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    go(-1);
                  }}
                  aria-label="تصویر قبلی"
                  className="absolute right-3 top-1/2 z-20 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
                >
                  <ChevronRight className="size-6" />
                </button>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    go(1);
                  }}
                  aria-label="تصویر بعدی"
                  className="absolute left-3 top-1/2 z-20 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
                >
                  <ChevronLeft className="size-6" />
                </button>

                <span className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-xs text-white backdrop-blur-md">
                  {toFa(currentIndex + 1)} / {toFa(total)}
                </span>
              </>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
