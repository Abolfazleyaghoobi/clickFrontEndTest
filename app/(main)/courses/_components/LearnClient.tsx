"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiArrowRight,
  FiChevronDown,
  FiExternalLink,
  FiFolder,
  FiImage,
  FiMic,
  FiPlayCircle,
  FiSearch,
  FiX,
} from "react-icons/fi";
import type { IconType } from "react-icons";

import type { Course } from "../_types/course.types";
// مسیر را با پروژه خودت تطبیق بده
import { getVideoSource, toFa } from "../_utils/course.utils";

type Props = {
  course: Course;
  initialStepId?: string;
  initialVideoId?: string;
};

type Step = Course["steps"][number];

type TabKey =
  | "videos"
  | "researches"
  | "conferences"
  | "projects"
  | "images"
  | "rules";

type TabDef = {
  key: TabKey;
  label: string;
  icon: IconType;
  count: number;
};

const wrapText = "min-w-0 whitespace-pre-line [overflow-wrap:anywhere]";

/* ------------------------- Helpers ------------------------- */

function getTabs(step: Step): TabDef[] {
  const tabs: TabDef[] = [
    {
      key: "videos",
      label: "ویدیوها",
      icon: FiPlayCircle,
      count: step.videos.length,
    },
    {
      key: "researches",
      label: "تحقیق",
      icon: FiSearch,
      count: step.researches.length,
    },
    {
      key: "conferences",
      label: "کنفرانس",
      icon: FiMic,
      count: step.conferences.length,
    },
    {
      key: "projects",
      label: "پروژه",
      icon: FiFolder,
      count: step.projects.length,
    },
    {
      key: "images",
      label: "تصاویر",
      icon: FiImage,
      count: step.images?.length ?? 0,
    },
    {
      key: "rules",
      label: "توجه و قوانین",
      icon: FiAlertTriangle,
      count: step.notes?.length ?? 0,
    },
  ];

  return tabs.filter((tab) => tab.count > 0);
}

function getSummary(step: Step) {
  const parts: string[] = [];

  if (step.videos.length > 0) parts.push(`${toFa(step.videos.length)} ویدیو`);
  if (step.researches.length > 0) {
    parts.push(`${toFa(step.researches.length)} تحقیق`);
  }
  if (step.conferences.length > 0) parts.push("کنفرانس");
  if (step.projects.length > 0) parts.push("پروژه");
  if ((step.images?.length ?? 0) > 0) {
    parts.push(`${toFa(step.images.length)} تصویر`);
  }
  if ((step.notes?.length ?? 0) > 0) parts.push("قوانین");

  return parts.join("، ");
}

/* ------------------------- Image gallery ------------------------- */

function StepImages({
  images,
  stepTitle,
}: {
  images: { id: string; url: string }[];
  stepTitle: string;
}) {
  const [index, setIndex] = useState<number | null>(null);

  const count = images.length;

  useEffect(() => {
    if (index === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIndex(null);

      // RTL: چپ = بعدی، راست = قبلی
      if (event.key === "ArrowLeft") {
        setIndex((i) => (i === null ? i : (i + 1) % count));
      }

      if (event.key === "ArrowRight") {
        setIndex((i) => (i === null ? i : (i - 1 + count) % count));
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [index, count]);

  const current = index === null ? null : images[index];

  return (
    <>
      <div className="grid grid-cols-1 gap-3 min-[460px]:grid-cols-2 xl:grid-cols-3">
        {images.map((image, i) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`مشاهده تصویر ${i + 1} از ${stepTitle}`}
            className="group relative block min-w-0 overflow-hidden rounded-xl border border-white/10 bg-black/20 outline-none transition hover:border-sky/40 focus-visible:ring-2 focus-visible:ring-sky"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.url}
              alt={`تصویر ${i + 1} - ${stepTitle}`}
              loading="lazy"
              className="aspect-video w-full object-cover transition duration-500 hover:scale-[1.03]"
            />
          </button>
        ))}
      </div>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="نمایش تصویر"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0b1220]/95 p-3 backdrop-blur-md sm:p-6"
          onClick={() => setIndex(null)}
        >
          <button
            type="button"
            onClick={() => setIndex(null)}
            aria-label="بستن تصویر"
            className="absolute left-3 top-[max(0.75rem,env(safe-area-inset-top))] z-10 grid size-11 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky sm:left-6 sm:top-6"
          >
            <FiX className="size-6" aria-hidden />
          </button>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setIndex((i) => (i === null ? i : (i - 1 + count) % count));
                }}
                aria-label="تصویر قبلی"
                className="absolute right-3 top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky sm:right-6"
              >
                <FiArrowRight className="size-5" aria-hidden />
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setIndex((i) => (i === null ? i : (i + 1) % count));
                }}
                aria-label="تصویر بعدی"
                className="absolute left-3 top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky sm:left-6"
              >
                <FiArrowLeft className="size-5" aria-hidden />
              </button>

              <span className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-xs text-white">
                {toFa((index ?? 0) + 1)} / {toFa(count)}
              </span>
            </>
          )}

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.url}
            alt={`تصویر ${(index ?? 0) + 1} - ${stepTitle}`}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[80dvh] max-w-full rounded-lg object-contain sm:max-h-[88dvh]"
          />
        </div>
      )}
    </>
  );
}

/* ------------------------- Tab panels ------------------------- */

function VideoList({ videos }: { videos: Step["videos"] }) {
  return (
    <ul className="space-y-2.5">
      {videos.map((video, i) => (
        <li key={video.id} className="min-w-0">
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-16 min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 outline-none transition hover:border-sky/40 hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-sky"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-sky/10 text-sky transition group-hover:bg-sky group-hover:text-black">
              <FiPlayCircle className="size-5" aria-hidden />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-[11px] text-muted">
                ویدیوی {toFa(i + 1)}
              </span>
              <span className={`block text-sm font-bold leading-6 ${wrapText}`}>
                {video.title}
              </span>
            </span>

            <span className="flex shrink-0 items-center gap-2">
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-bold text-muted">
                {getVideoSource(video.url)}
              </span>
              <FiExternalLink
                className="size-4 text-white/30 transition group-hover:text-sky"
                aria-hidden
              />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function NumberedList({ items }: { items: { id: string; title: string }[] }) {
  return (
    <ol className="space-y-2.5">
      {items.map((item, i) => (
        <li
          key={item.id}
          className="flex min-w-0 items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"
        >
          <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-sky/10 text-xs font-black text-sky">
            {toFa(i + 1)}
          </span>

          <span className={`flex-1 text-sm leading-7 ${wrapText}`}>
            {item.title}
          </span>
        </li>
      ))}
    </ol>
  );
}

function ProjectList({ projects }: { projects: Step["projects"] }) {
  return (
    <div className="space-y-3">
      {projects.map((project, i) => (
        <article
          key={project.id}
          className="min-w-0 rounded-xl border border-sky/20 bg-sky/[0.04] p-4"
        >
          {projects.length > 1 && (
            <p className="mb-2 text-xs font-bold text-sky">
              پروژه {toFa(i + 1)}
            </p>
          )}

          <p className={`text-sm leading-8 ${wrapText}`}>{project.title}</p>
        </article>
      ))}
    </div>
  );
}

function RulesList({ notes }: { notes: string[] }) {
  return (
    <ul className="min-w-0 space-y-1.5 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-4">
      {notes.map((note, i) => (
        <li
          key={`${i}-${note}`}
          className="flex min-w-0 items-start gap-2 text-sm leading-7 text-white/85"
        >
          <span className="mt-3 size-1.5 shrink-0 rounded-full bg-amber-300" />
          <span className={`flex-1 ${wrapText}`}>{note}</span>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------- Bottom sheets ------------------------- */

function useSheetBehavior(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);
}

function StepSheet({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useSheetBehavior(open, onClose);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="فهرست قدم‌ها"
      className="fixed inset-0 z-[90] flex items-end bg-[#0b1220]/60 backdrop-blur-sm lg:hidden"
      onClick={onClose}
    >
      <div
        className="max-h-[80dvh] w-full overflow-y-auto rounded-t-2xl border-t border-white/10 bg-[#0b1220] p-3 pb-[max(1rem,env(safe-area-inset-bottom))]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="text-sm font-black">قدم‌های دوره</h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="grid size-9 place-items-center rounded-lg bg-white/10 transition hover:bg-white/20"
          >
            <FiX className="size-4" aria-hidden />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function TabSheet({
  open,
  onClose,
  tabs,
  activeKey,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  tabs: TabDef[];
  activeKey: TabKey | undefined;
  onSelect: (key: TabKey) => void;
}) {
  useSheetBehavior(open, onClose);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="انتخاب بخش"
      className="fixed inset-0 z-[90] flex items-end bg-[#0b1220]/60 backdrop-blur-sm sm:hidden"
      onClick={onClose}
    >
      <div
        className="max-h-[80dvh] w-full overflow-y-auto rounded-t-2xl border-t border-white/10 bg-[#0b1220] p-3 pb-[max(1rem,env(safe-area-inset-bottom))]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="text-sm font-black">محتوای قدم</h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="grid size-9 place-items-center rounded-lg bg-white/10 transition hover:bg-white/20"
          >
            <FiX className="size-4" aria-hidden />
          </button>
        </div>

        <ul role="listbox" aria-label="بخش‌های قدم" className="space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = tab.key === activeKey;
            const isRules = tab.key === "rules";

            return (
              <li key={tab.key}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => onSelect(tab.key)}
                  className={`flex min-h-12 w-full min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 text-start outline-none transition-colors focus-visible:ring-2 ${
                    isRules
                      ? "focus-visible:ring-amber-300/60"
                      : "focus-visible:ring-sky"
                  } ${
                    selected
                      ? isRules
                        ? "bg-amber-300/10 ring-1 ring-amber-300/30"
                        : "bg-sky/10 ring-1 ring-sky/30"
                      : "hover:bg-white/[0.05]"
                  }`}
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-lg transition-colors ${
                      selected
                        ? isRules
                          ? "bg-amber-300 text-black"
                          : "bg-sky text-black"
                        : isRules
                          ? "bg-amber-300/10 text-amber-300"
                          : "bg-white/10 text-sky"
                    }`}
                  >
                    <Icon className="size-4" aria-hidden />
                  </span>

                  <span className="min-w-0 flex-1 text-sm font-bold">
                    {tab.label}
                  </span>

                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      selected
                        ? isRules
                          ? "bg-amber-300 text-black"
                          : "bg-sky text-black"
                        : "bg-white/10 text-muted"
                    }`}
                  >
                    {toFa(tab.count)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------- Step body (tabs) ------------------------- */

function StepBody({ step }: { step: Step }) {
  const tabs = useMemo(() => getTabs(step), [step]);
  const [active, setActive] = useState<TabKey | null>(tabs[0]?.key ?? null);
  const [tabSheetOpen, setTabSheetOpen] = useState(false);

  const closeTabSheet = useCallback(() => setTabSheetOpen(false), []);

  const images = step.images ?? [];

  if (tabs.length === 0 && !step.description) {
    return (
      <p className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-muted">
        برای این قدم هنوز محتوایی ثبت نشده است.
      </p>
    );
  }

  const activeTab = tabs.find((tab) => tab.key === active) ?? tabs[0];
  const ActiveIcon = activeTab?.icon;
  const activeIsRules = activeTab?.key === "rules";

  return (
    <div className="min-w-0 space-y-5">
      {step.description && (
        <p className={`text-sm leading-8 text-white/80 ${wrapText}`}>
          {step.description}
        </p>
      )}

      {tabs.length > 0 && (
        <div className="min-w-0">
          {/* Mobile: دکمه‌ی انتخاب که Bottom Sheet باز می‌کند */}
          <button
            type="button"
            onClick={() => setTabSheetOpen(true)}
            aria-haspopup="dialog"
            className={`mb-4 flex min-h-12 w-full items-center gap-3 rounded-xl border bg-white/[0.03] px-3 text-start outline-none transition hover:bg-white/[0.06] focus-visible:ring-2 sm:hidden ${
              activeIsRules
                ? "border-amber-300/30 focus-visible:ring-amber-300/60"
                : "border-white/10 focus-visible:ring-sky"
            }`}
          >
            {ActiveIcon && (
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                  activeIsRules
                    ? "bg-amber-300/10 text-amber-300"
                    : "bg-sky/10 text-sky"
                }`}
              >
                <ActiveIcon className="size-4" aria-hidden />
              </span>
            )}

            <span className="min-w-0 flex-1 truncate text-sm font-bold">
              {activeTab?.label}
            </span>

            <span
              className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                activeIsRules ? "bg-amber-300 text-black" : "bg-sky text-black"
              }`}
            >
              {toFa(activeTab?.count ?? 0)}
            </span>

            <FiChevronDown className="size-4 shrink-0 text-muted" aria-hidden />
          </button>

          <TabSheet
            open={tabSheetOpen}
            onClose={closeTabSheet}
            tabs={tabs}
            activeKey={activeTab?.key}
            onSelect={(key) => {
              setActive(key);
              setTabSheetOpen(false);
            }}
          />

          {/* Desktop / tablet: Tabs */}
          <div
            role="tablist"
            aria-label="محتوای قدم"
            className="mb-4 hidden gap-1 overflow-x-auto border-b border-white/10 sm:flex [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab?.key === tab.key;
              const isRules = tab.key === "rules";

              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActive(tab.key)}
                  className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-[13px] font-bold outline-none transition-colors focus-visible:bg-white/[0.05] ${
                    selected
                      ? isRules
                        ? "border-amber-300 text-white"
                        : "border-sky text-white"
                      : isRules
                        ? "border-transparent text-amber-200/70 hover:text-amber-200"
                        : "border-transparent text-muted hover:text-white"
                  }`}
                >
                  <Icon className="size-4" aria-hidden />
                  {tab.label}
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                      selected
                        ? isRules
                          ? "bg-amber-300 text-black"
                          : "bg-sky text-black"
                        : "bg-white/10"
                    }`}
                  >
                    {toFa(tab.count)}
                  </span>
                </button>
              );
            })}
          </div>

          <div role="tabpanel" className="min-w-0">
            {activeTab?.key === "videos" && <VideoList videos={step.videos} />}

            {activeTab?.key === "researches" && (
              <NumberedList items={step.researches} />
            )}

            {activeTab?.key === "conferences" && (
              <NumberedList items={step.conferences} />
            )}

            {activeTab?.key === "projects" && (
              <ProjectList projects={step.projects} />
            )}

            {activeTab?.key === "images" && (
              <StepImages images={images} stepTitle={step.title} />
            )}

            {activeTab?.key === "rules" && <RulesList notes={step.notes} />}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------- Steps list ------------------------- */

function StepList({
  steps,
  activeIndex,
  onSelect,
}: {
  steps: Step[];
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <ol className="space-y-1">
      {steps.map((step, i) => {
        const isActive = i === activeIndex;
        const summary = getSummary(step);

        return (
          <li key={step.id}>
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-current={isActive ? "step" : undefined}
              className={`flex w-full min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sky ${
                isActive
                  ? "bg-sky/10 ring-1 ring-sky/30"
                  : "hover:bg-white/[0.05]"
              }`}
            >
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-lg text-xs font-black transition-colors ${
                  isActive ? "bg-sky text-black" : "bg-white/10"
                }`}
              >
                {toFa(i + 1)}
              </span>

              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 block text-[13px] font-bold leading-5 [overflow-wrap:anywhere]">
                  {step.title}
                </span>

                {summary && (
                  <span className="mt-0.5 block truncate text-[11px] text-muted">
                    {summary}
                  </span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------- Main ------------------------- */

export default function LearnClient({ course, initialStepId }: Props) {
  const steps = course.steps;

  const [activeId, setActiveId] = useState<string | null>(
    steps.find((s) => s.id === initialStepId)?.id ?? steps[0]?.id ?? null,
  );
  const [sheetOpen, setSheetOpen] = useState(false);

  // Sync current step to URL
  useEffect(() => {
    if (!activeId) return;

    try {
      const url = new URL(window.location.href);
      url.searchParams.set("step", activeId);
      window.history.replaceState(window.history.state, "", url);
    } catch {
      // ignore
    }
  }, [activeId]);

  const activeIndex = Math.max(
    0,
    steps.findIndex((s) => s.id === activeId),
  );

  const goTo = useCallback(
    (index: number) => {
      const target = steps[index];

      if (!target) return;

      setActiveId(target.id);
      setSheetOpen(false);

      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [steps],
  );

  const closeSheet = useCallback(() => setSheetOpen(false), []);

  if (steps.length === 0) {
    return (
      <div className="w-full px-4 py-24 text-center">
        <h1 className="text-xl font-black">هنوز محتوایی منتشر نشده</h1>
        <p className="mt-2 text-sm text-muted">
          برای این دوره هنوز قدمی ثبت نشده است.
        </p>
        <Link
          href={`/courses/${course.id}`}
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-white px-6 text-sm font-bold text-black"
        >
          بازگشت به دوره
        </Link>
      </div>
    );
  }

  const active = steps[activeIndex];
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === steps.length - 1;

  return (
    <div className="mx-auto w-full max-w-6xl px-3 pb-28 pt-4 sm:px-6 sm:pt-6 lg:pb-10">
      {/* Header */}
      <header className="mb-5 flex items-center gap-3 sm:mb-6">
        <Link
          href={`/courses/${course.id}`}
          aria-label="بازگشت به دوره"
          className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/10 transition hover:bg-white/20"
        >
          <FiArrowRight className="size-4" aria-hidden />
        </Link>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-black sm:text-2xl">
            {course.title}
          </h1>

          <p className="text-xs text-muted">{toFa(steps.length)} قدم</p>
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        {/* Desktop: فهرست قدم‌ها */}
        <aside
          aria-label="قدم‌ها"
          className="hidden max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-white/10 bg-white/[0.02] p-2 lg:sticky lg:top-4 lg:block"
        >
          <StepList steps={steps} activeIndex={activeIndex} onSelect={goTo} />
        </aside>

        <main className="min-w-0">
          {/* Mobile: انتخاب قدم */}
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-haspopup="dialog"
            className="mb-4 flex min-h-12 w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-start transition hover:bg-white/[0.06] lg:hidden"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] text-muted">
                قدم {toFa(activeIndex + 1)} از {toFa(steps.length)}
              </span>

              <span className="block truncate text-sm font-bold">
                {active.title}
              </span>
            </span>

            <FiChevronDown className="size-4 shrink-0 text-muted" aria-hidden />
          </button>

          <article className="min-w-0">
            <header className="mb-4 hidden items-start gap-3 lg:flex">
              <span className="mt-1 grid size-10 shrink-0 place-items-center rounded-xl bg-sky text-sm font-black text-black">
                {toFa(activeIndex + 1)}
              </span>

              <div className="min-w-0">
                <p className="text-xs text-muted">
                  قدم {toFa(activeIndex + 1)} از {toFa(steps.length)}
                </p>

                <h2 className="text-2xl font-black leading-9 [overflow-wrap:anywhere]">
                  {active.title}
                </h2>
              </div>
            </header>

            <h2 className="mb-4 text-lg font-black leading-8 [overflow-wrap:anywhere] lg:hidden">
              {active.title}
            </h2>

            {/* key باعث می‌شود با تغییر قدم، تب اول انتخاب شود */}
            <StepBody key={active.id} step={active} />
          </article>

          {/* Footer: موبایل ثابت پایین، دسکتاپ زیر محتوا */}
          <nav
            aria-label="ناوبری قدم‌ها"
            className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2 border-t border-white/10 bg-[#0b1220]/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:static lg:z-auto lg:mt-8 lg:bg-transparent lg:px-0 lg:pb-0 lg:pt-5 lg:backdrop-blur-none"
          >
            <button
              type="button"
              disabled={isFirst}
              onClick={() => goTo(activeIndex - 1)}
              aria-label="قدم قبلی"
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-bold transition hover:bg-white/[0.06] disabled:pointer-events-none disabled:opacity-30 lg:flex-none lg:px-6"
            >
              <FiArrowRight className="size-4" aria-hidden />
              قبلی
            </button>

            <button
              type="button"
              disabled={isLast}
              onClick={() => goTo(activeIndex + 1)}
              aria-label="قدم بعدی"
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-bold transition hover:bg-white/[0.06] disabled:pointer-events-none disabled:opacity-30 lg:flex-none lg:px-6"
            >
              بعدی
              <FiArrowLeft className="size-4" aria-hidden />
            </button>
          </nav>
        </main>
      </div>

      <StepSheet open={sheetOpen} onClose={closeSheet}>
        <StepList steps={steps} activeIndex={activeIndex} onSelect={goTo} />
      </StepSheet>
    </div>
  );
}
