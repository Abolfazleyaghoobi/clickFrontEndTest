"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  AlertCircle,
  ExternalLink,
  FolderKanban,
  Image as ImageIcon,
  Mic,
  PlayCircle,
  Search,
  X,
} from "lucide-react";

import type { CourseStep } from "../_types/course.types";
import { toFa } from "../_utils/course.utils";

const wrapText = "min-w-0 whitespace-pre-line [overflow-wrap:anywhere]";

type StepImage = CourseStep["images"][number];

function DetailCard({
  icon,
  title,
  count,
  children,
}: {
  icon: ReactNode;
  title: string;
  count?: number;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 w-full rounded-xl border border-white/[0.07] bg-black/20 p-3 sm:rounded-2xl sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h4 className="flex min-w-0 items-center gap-2 text-[13px] font-bold sm:text-sm">
          <span className="shrink-0 text-sky">{icon}</span>
          <span className="min-w-0 [overflow-wrap:anywhere]">{title}</span>
        </h4>

        {count !== undefined && (
          <span className="shrink-0 rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] text-muted sm:text-[11px]">
            {toFa(count)}
          </span>
        )}
      </div>

      {children}
    </section>
  );
}

function NumberedList({ items }: { items: { id: string; text: string }[] }) {
  return (
    <ul className="min-w-0 space-y-2">
      {items.map((item, index) => (
        <li
          key={item.id}
          className="flex min-w-0 items-start gap-2.5 text-xs leading-6 sm:text-[13px] sm:leading-7"
        >
          <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-md bg-blue/10 text-[10px] font-bold text-sky">
            {toFa(index + 1)}
          </span>

          <span className={`flex-1 ${wrapText}`}>{item.text}</span>
        </li>
      ))}
    </ul>
  );
}

export default function StepDetails({ step }: { step: CourseStep }) {
  const [selectedImage, setSelectedImage] = useState<StepImage | null>(null);

  useEffect(() => {
    if (!selectedImage) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedImage(null);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedImage]);

  const hasContent =
    step.description ||
    step.images.length > 0 ||
    step.videos.length > 0 ||
    step.researches.length > 0 ||
    step.conferences.length > 0 ||
    step.projects.length > 0 ||
    step.notes.length > 0;

  if (!hasContent) return null;

  return (
    <>
      <div className="min-w-0 px-4 pb-4 sm:px-6 sm:pb-5">
        <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
          {step.description && (
            <p
              className={`text-xs leading-7 text-white/80 sm:text-[13px] sm:leading-8 ${wrapText}`}
            >
              {step.description}
            </p>
          )}

          {step.images.length > 0 && (
            <DetailCard
              icon={<ImageIcon className="size-4" />}
              title="تصاویر قدم"
              count={step.images.length}
            >
              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {step.images.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    aria-label={`نمایش تصویر ${toFa(index + 1)}`}
                    className="group relative min-w-0 overflow-hidden rounded-xl border border-white/10 bg-black/20 text-start transition-all duration-200 hover:border-sky/50 hover:bg-sky/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <img
                        src={image.url}
                        alt={`تصویر ${toFa(index + 1)} از ${step.title}`}
                        width={800}
                        height={600}
                        loading={index === 0 ? "eager" : "lazy"}
                        fetchPriority={index === 0 ? "high" : "auto"}
                        decoding="async"
                        draggable={false}
                        className="size-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex items-center justify-between border-t border-white/[0.07] px-3 py-2.5">
                      <span className="text-xs font-medium text-muted">
                        تصویر {toFa(index + 1)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </DetailCard>
          )}

          {(step.videos.length > 0 ||
            step.researches.length > 0 ||
            step.conferences.length > 0) && (
            <div className="rounded-xl border space-y-4 border-white/15 bg-white/[0.07] p-4 transition-colors hover:border-white/25 hover:bg-white/[0.09]">
              {step.videos.length > 0 && (
                <DetailCard
                  icon={<PlayCircle className="size-4" />}
                  title="ویدئوها"
                  count={step.videos.length}
                >
                  <ul className="min-w-0 space-y-2">
                    {step.videos.map((video) => (
                      <li key={video.id} className="min-w-0">
                        <a
                          href={video.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex min-w-0 items-start gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] p-2.5 transition hover:border-sky/30 hover:bg-white/[0.04]"
                        >
                          <PlayCircle className="mt-0.5 size-4 shrink-0 text-sky" />

                          <span className="min-w-0 flex-1">
                            <span
                              className={`block text-xs font-medium leading-6 sm:text-[13px] ${wrapText}`}
                            >
                              {video.title}
                            </span>

                            <span
                              dir="ltr"
                              className="block text-start text-[10px] leading-5 text-muted [overflow-wrap:anywhere] sm:text-[11px]"
                            >
                              {video.url}
                            </span>
                          </span>

                          <ExternalLink className="mt-1 size-3.5 shrink-0 text-white/30 transition group-hover:text-sky" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </DetailCard>
              )}

              {step.researches.length > 0 && (
                <DetailCard
                  icon={<Search className="size-4" />}
                  title="تحقیق"
                  count={step.researches.length}
                >
                  <NumberedList
                    items={step.researches.map((item) => ({
                      id: item.id,
                      text: item.title,
                    }))}
                  />
                </DetailCard>
              )}

              {step.conferences.length > 0 && (
                <DetailCard
                  icon={<Mic className="size-4" />}
                  title="کنفرانس"
                  count={step.conferences.length}
                >
                  <NumberedList
                    items={step.conferences.map((item) => ({
                      id: item.id,
                      text: item.title,
                    }))}
                  />
                </DetailCard>
              )}
            </div>
          )}

          {step.projects.length > 0 && (
            <DetailCard
              icon={<FolderKanban className="size-4" />}
              title="پروژه"
            >
              <div className="min-w-0 space-y-3">
                {step.projects.map((project) => (
                  <p
                    key={project.id}
                    className={`text-xs leading-7 sm:text-[13px] sm:leading-8 ${wrapText}`}
                  >
                    {project.title}
                  </p>
                ))}
              </div>
            </DetailCard>
          )}

          {step.notes.length > 0 && (
            <DetailCard
              icon={<AlertCircle className="size-4" />}
              title="توجه و قوانین"
            >
              <ul className="min-w-0 space-y-2">
                {step.notes.map((note, index) => (
                  <li
                    key={`${index}-${note}`}
                    className="flex min-w-0 items-start gap-2.5 text-xs leading-6 sm:text-[13px] sm:leading-7"
                  >
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-sky" />

                    <span className={`flex-1 ${wrapText}`}>{note}</span>
                  </li>
                ))}
              </ul>
            </DetailCard>
          )}
        </div>
      </div>

      {selectedImage &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center overflow-hidden bg-black/75 p-3 backdrop-blur-sm sm:p-6"
            onClick={() => setSelectedImage(null)}
            role="dialog"
            aria-modal="true"
            aria-label="نمایش تصویر قدم"
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label="بستن تصویر"
              className="absolute left-4 top-4 z-30 flex size-11 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white shadow-lg transition hover:border-red-400/50 hover:bg-red-500/20 hover:text-red-300"
            >
              <X className="size-5" />
            </button>

            <div
              className="relative z-10 flex h-full w-full items-center justify-center"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="relative h-full w-full">
                <Image
                  src={selectedImage.url}
                  alt={`تصویر قدم ${step.title}`}
                  fill
                  sizes="100vw"
                  quality={90}
                  priority
                  unoptimized
                  className="object-contain"
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
