"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChangeEvent,
  FormEvent,
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  FiAlertCircle,
  FiArrowDown,
  FiArrowRight,
  FiArrowUp,
  FiCheck,
  FiChevronDown,
  FiCopy,
  FiFileText,
  FiImage,
  FiLink,
  FiList,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiUpload,
  FiUsers,
  FiVideo,
} from "react-icons/fi";
import type { IconType } from "react-icons";

import { createCourse } from "../_services/courses.service";

/* ------------------------------------------------------------------ */
/* Constants & types                                                   */
/* ------------------------------------------------------------------ */

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_STEP_IMAGES = 10;

type VideoItem = {
  id: string;
  title: string;
  url: string;
};

type TextItem = {
  id: string;
  text: string;
};

type StepImage = {
  id: string;
  file: File;
  preview: string;
};

type Step = {
  id: string;
  title: string;
  description: string;
  videos: VideoItem[];
  researches: TextItem[];
  conferences: TextItem[];
  project: string;
  notes: string;
  isFree: boolean;
  images: StepImage[];
};

type CourseImage = {
  id: string;
  file: File;
  preview: string;
};

type TabKey =
  | "videos"
  | "research"
  | "conference"
  | "project"
  | "notes"
  | "images";

const TABS: {
  key: TabKey;
  label: string;
  icon: IconType;
  tone: string;
}[] = [
  {
    key: "videos",
    label: "ویدئوها",
    icon: FiVideo,
    tone: "bg-blue/10 text-sky",
  },
  {
    key: "research",
    label: "تحقیق",
    icon: FiSearch,
    tone: "bg-purple-500/10 text-purple-300",
  },
  {
    key: "conference",
    label: "کنفرانس",
    icon: FiUsers,
    tone: "bg-amber-400/10 text-amber-300",
  },
  {
    key: "project",
    label: "پروژه",
    icon: FiFileText,
    tone: "bg-emerald-400/10 text-emerald-300",
  },
  {
    key: "notes",
    label: "توجه و قوانین",
    icon: FiAlertCircle,
    tone: "bg-red-400/10 text-red-300",
  },
  {
    key: "images",
    label: "تصاویر",
    icon: FiImage,
    tone: "bg-pink-500/10 text-pink-300",
  },
];

const inputClass =
  "h-12 w-full rounded-2xl border border-white/[0.08] bg-black/20 px-4 text-sm text-white outline-none transition placeholder:text-muted/60 focus:border-blue/60 focus:ring-4 focus:ring-blue/10";

const smallInputClass =
  "h-11 w-full rounded-xl border border-white/[0.07] bg-black/20 px-3 text-xs text-white outline-none transition placeholder:text-muted/60 focus:border-blue/50";

const createEmptyStep = (): Step => ({
  id: crypto.randomUUID(),
  title: "",
  description: "",
  videos: [],
  researches: [],
  conferences: [],
  project: "",
  notes: "",
  isFree: false,
  images: [],
});

const tabCount = (step: Step, key: TabKey) => {
  switch (key) {
    case "videos":
      return step.videos.length;
    case "research":
      return step.researches.length;
    case "conference":
      return step.conferences.length;
    case "project":
      return step.project.trim() ? 1 : 0;
    case "notes":
      return step.notes.trim() ? 1 : 0;
    case "images":
      return step.images.length;
  }
};

/* ------------------------------------------------------------------ */
/* Small reusable editors                                              */
/* ------------------------------------------------------------------ */

function TextListEditor({
  items,
  onChange,
  placeholder,
  addLabel,
}: {
  items: TextItem[];
  onChange: (items: TextItem[]) => void;
  placeholder: string;
  addLabel: string;
}) {
  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <p className="rounded-xl border border-dashed border-white/[0.08] px-4 py-5 text-center text-xs text-muted">
          هنوز موردی اضافه نشده. برای شروع دکمه زیر را بزنید.
        </p>
      )}

      {items.map((item, index) => (
        <div key={item.id} className="flex items-center gap-2">
          <span className="w-5 shrink-0 text-center text-xs text-muted">
            {index + 1}
          </span>

          <input
            value={item.text}
            onChange={(e) =>
              onChange(
                items.map((i) =>
                  i.id === item.id ? { ...i, text: e.target.value } : i,
                ),
              )
            }
            placeholder={placeholder}
            className={smallInputClass}
          />

          <button
            type="button"
            aria-label="حذف"
            onClick={() => onChange(items.filter((i) => i.id !== item.id))}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted transition hover:bg-red-500/10 hover:text-red-400"
          >
            <FiTrash2 size={15} />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={() =>
          onChange([...items, { id: crypto.randomUUID(), text: "" }])
        }
        className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-1 py-1 text-xs font-medium text-sky transition hover:text-white"
      >
        <FiPlus size={15} />
        {addLabel}
      </button>
    </div>
  );
}

function VideoListEditor({
  videos,
  onChange,
}: {
  videos: VideoItem[];
  onChange: (videos: VideoItem[]) => void;
}) {
  const update = (id: string, field: "title" | "url", value: string) => {
    onChange(
      videos.map((video) =>
        video.id === id ? { ...video, [field]: value } : video,
      ),
    );
  };

  return (
    <div className="space-y-3">
      {videos.length === 0 && (
        <p className="rounded-xl border border-dashed border-white/[0.08] px-4 py-5 text-center text-xs text-muted">
          هنوز ویدئویی اضافه نشده. برای شروع دکمه زیر را بزنید.
        </p>
      )}

      {videos.map((video, index) => (
        <div
          key={video.id}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs text-muted">ویدئوی {index + 1}</span>

            <button
              type="button"
              aria-label="حذف ویدئو"
              onClick={() => onChange(videos.filter((v) => v.id !== video.id))}
              className="cursor-pointer text-muted transition hover:text-red-400"
            >
              <FiTrash2 size={15} />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={video.title}
              onChange={(e) => update(video.id, "title", e.target.value)}
              placeholder="عنوان ویدئو"
              className={smallInputClass}
            />

            <div className="relative">
              <FiLink
                size={15}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                dir="ltr"
                value={video.url}
                onChange={(e) => update(video.id, "url", e.target.value)}
                placeholder="https://..."
                className={`${smallInputClass} pl-3 pr-9`}
              />
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() =>
          onChange([...videos, { id: crypto.randomUUID(), title: "", url: "" }])
        }
        className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-1 py-1 text-xs font-medium text-sky transition hover:text-white"
      >
        <FiPlus size={15} />
        افزودن ویدئو
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step images editor                                                  */
/* ------------------------------------------------------------------ */

function StepImagesEditor({
  images,
  onChange,
}: {
  images: StepImage[];
  onChange: (images: StepImage[]) => void;
}) {
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    if (!files.length) return;

    setError(null);

    const remaining = MAX_STEP_IMAGES - images.length;

    if (remaining <= 0) {
      setError("هر قدم حداکثر می‌تواند ۱۰ تصویر داشته باشد.");
      event.target.value = "";
      return;
    }

    const validImages: StepImage[] = [];
    const errors: string[] = [];

    files.forEach((file) => {
      if (file.type !== "image/webp") {
        errors.push(`${file.name}: فقط فرمت WEBP مجاز است`);
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        errors.push(`${file.name}: حجم بیشتر از ۵ مگابایت`);
        return;
      }

      const duplicate = images.some(
        (image) =>
          image.file.name === file.name &&
          image.file.size === file.size &&
          image.file.lastModified === file.lastModified,
      );

      if (duplicate) return;

      validImages.push({
        id: crypto.randomUUID(),
        file,
        preview: URL.createObjectURL(file),
      });
    });

    const acceptedImages = validImages.slice(0, remaining);

    validImages.slice(remaining).forEach((image) => {
      URL.revokeObjectURL(image.preview);
    });

    if (validImages.length > remaining) {
      errors.push("حداکثر ۱۰ تصویر برای هر قدم مجاز است.");
    }

    if (errors.length) {
      setError(errors.join(" • "));
    }

    if (acceptedImages.length) {
      onChange([...images, ...acceptedImages]);
    }

    event.target.value = "";
  };

  const removeImage = (id: string) => {
    const image = images.find((item) => item.id === id);

    if (image) {
      URL.revokeObjectURL(image.preview);
    }

    onChange(images.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-white">تصاویر این قدم</p>
          <p className="mt-1 text-[11px] text-muted">
            تصاویر مرتبط با محتوای این قدم را انتخاب کنید.
          </p>
        </div>

        <span className="rounded-lg bg-white/[0.05] px-3 py-1.5 text-xs text-muted">
          {images.length} / {MAX_STEP_IMAGES} تصویر
        </span>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <div
              key={image.id}
              className="group relative aspect-square overflow-hidden rounded-2xl border border-white/[0.08] bg-black/20"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.preview}
                alt={`تصویر ${index + 1} از قدم`}
                className="h-full w-full object-cover"
              />

              <span className="absolute right-2 top-2 rounded-lg bg-black/60 px-2 py-1 text-[10px] text-white backdrop-blur-sm">
                تصویر {index + 1}
              </span>

              <button
                type="button"
                onClick={() => removeImage(image.id)}
                aria-label="حذف تصویر"
                className="absolute left-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-black/60 text-red-300 opacity-100 backdrop-blur-sm transition hover:bg-red-500/20 hover:text-red-400 sm:opacity-0 sm:group-hover:opacity-100"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {images.length < MAX_STEP_IMAGES && (
        <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.12] bg-black/20 px-4 py-6 text-center transition hover:border-blue/40 hover:bg-blue/[0.03]">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue/10 text-sky">
            <FiUpload size={21} />
          </span>

          <span className="text-sm font-medium text-white">
            افزودن تصویر به این قدم
          </span>

          <span className="mt-2 text-[11px] leading-6 text-muted">
            فرمت WEBP • حداکثر ۵ مگابایت برای هر تصویر
          </span>

          <span className="mt-1 text-[11px] text-muted">
            امکان انتخاب {MAX_STEP_IMAGES - images.length} تصویر دیگر
          </span>

          <input
            type="file"
            accept=".webp,image/webp"
            multiple
            className="hidden"
            onChange={handleImageChange}
          />
        </label>
      )}

      {error && (
        <p className="rounded-xl border border-red-500/10 bg-red-500/[0.04] px-3 py-2 text-xs leading-6 text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step card                                                           */
/* ------------------------------------------------------------------ */

function StepCard({
  step,
  index,
  total,
  isOpen,
  isNew,
  onToggle,
  onChange,
  onDelete,
  onDuplicate,
  onMove,
}: {
  step: Step;
  index: number;
  total: number;
  isOpen: boolean;
  isNew: boolean;
  onToggle: () => void;
  onChange: (patch: Partial<Step>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMove: (direction: -1 | 1) => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<TabKey>("videos");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isNew) return;

    const timer = setTimeout(() => {
      cardRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      titleRef.current?.focus({ preventScroll: true });
    }, 60);

    return () => clearTimeout(timer);
  }, [isNew]);

  useEffect(() => {
    if (!confirmDelete) return;

    const timer = setTimeout(() => setConfirmDelete(false), 3000);

    return () => clearTimeout(timer);
  }, [confirmDelete]);

  const activeTab = TABS.find((t) => t.key === tab)!;

  const iconButton =
    "flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-muted transition hover:bg-white/[0.06] hover:text-white disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-30";

  return (
    <div
      ref={cardRef}
      className={`scroll-mt-24 overflow-hidden rounded-2xl border transition-colors ${
        isOpen
          ? "border-blue/30 bg-blue/[0.03]"
          : "border-white/[0.07] bg-black/15 hover:border-white/[0.12]"
      }`}
    >
      {/* Header */}
      <div className="flex items-center gap-2 p-3 sm:p-4">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 text-right"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue/10 text-sm font-bold text-sky">
            {String(index + 1).padStart(2, "0")}
          </span>

          <span className="min-w-0 flex-1">
            <span
              className={`block truncate text-sm font-semibold ${
                step.title.trim() ? "text-white" : "text-amber-300"
              }`}
            >
              {step.title.trim() || "قدم بدون عنوان"}
            </span>

            <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
              <span>{step.videos.length} ویدئو</span>
              <span>{step.researches.length} تحقیق</span>
              <span>{step.conferences.length} مورد کنفرانس</span>

              {step.project.trim() && (
                <span className="text-emerald-300">پروژه دارد</span>
              )}

              {step.notes.trim() && (
                <span className="text-red-300">توجه دارد</span>
              )}

              {step.images.length > 0 && (
                <span className="text-sky">{step.images.length} تصویر</span>
              )}
            </span>
          </span>

          <FiChevronDown
            size={18}
            className={`shrink-0 text-muted transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            aria-label="انتقال به بالا"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            className={iconButton}
          >
            <FiArrowUp size={16} />
          </button>

          <button
            type="button"
            aria-label="انتقال به پایین"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            className={iconButton}
          >
            <FiArrowDown size={16} />
          </button>

          <button
            type="button"
            aria-label="کپی قدم"
            onClick={onDuplicate}
            className={`${iconButton} hidden sm:flex`}
          >
            <FiCopy size={15} />
          </button>

          {confirmDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="h-9 cursor-pointer rounded-xl bg-red-500/15 px-3 text-xs font-medium text-red-300 transition hover:bg-red-500/25"
            >
              حذف شود؟
            </button>
          ) : (
            <button
              type="button"
              aria-label="حذف قدم"
              onClick={() => setConfirmDelete(true)}
              className={`${iconButton} hover:!bg-red-500/10 hover:!text-red-400`}
            >
              <FiTrash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      {isOpen && (
        <div className="border-t border-white/[0.06] p-4 sm:p-6">
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <label className="mb-2.5 block text-sm font-medium text-white">
                عنوان قدم
              </label>
              <input
                ref={titleRef}
                value={step.title}
                onChange={(e) => onChange({ title: e.target.value })}
                placeholder="مثلاً: معرفی برنامه‌نویسی و محیط"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2.5 block text-sm font-medium text-white">
                توضیح قدم
              </label>
              <input
                value={step.description}
                onChange={(e) => onChange({ description: e.target.value })}
                placeholder="توضیح کوتاه درباره این قدم..."
                className={inputClass}
              />
            </div>
          </div>

          {/* Free / Paid Step Access */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.07] bg-black/20 p-4">
            <div>
              <p className="text-sm font-semibold text-white">
                وضعیت دسترسی استپ
              </p>
              <p className="mt-1 text-xs text-muted">
                آیا این استپ برای دانشجو رایگان است؟
              </p>
            </div>

            <button
              type="button"
              aria-pressed={step.isFree}
              onClick={() => onChange({ isFree: !step.isFree })}
              className={`inline-flex min-w-24 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                step.isFree
                  ? "border border-emerald-400/20 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20"
                  : "border border-amber-400/20 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  step.isFree ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              {step.isFree ? "رایگان" : "پولی"}
            </button>
          </div>

          {/* Tabs */}
          <div
            role="tablist"
            className="mt-7 flex flex-wrap gap-1 rounded-2xl border border-white/[0.06] bg-black/20 p-1"
          >
            {TABS.map((item) => {
              const count = tabCount(step, item.key);
              const selected = tab === item.key;
              const Icon = item.icon;

              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTab(item.key)}
                  className={`flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-2 py-2.5 text-xs font-medium transition sm:flex-none sm:px-3.5 ${
                    selected
                      ? "bg-white/[0.08] text-white"
                      : "text-muted hover:bg-white/[0.03] hover:text-white"
                  }`}
                >
                  <Icon size={15} />
                  {item.label}

                  {count > 0 && (
                    <span
                      className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] ${item.tone}`}
                    >
                      {item.key === "project" || item.key === "notes"
                        ? "✓"
                        : count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" className="mt-4">
            <p className="mb-4 text-[11px] text-muted">
              {activeTab.key === "videos" &&
                "ویدئوهای آموزشی این قدم را اضافه کنید."}
              {activeTab.key === "research" &&
                "موضوعاتی که دانشجو باید درباره‌شان تحقیق کند."}
              {activeTab.key === "conference" &&
                "مواردی که دانشجو باید در کنفرانس ارائه کند."}
              {activeTab.key === "project" &&
                "پروژه‌ای که برای این قدم باید انجام شود."}
              {activeTab.key === "notes" &&
                "نکات مهم و قوانین این قدم برای دانشجو."}
              {activeTab.key === "images" &&
                "تصاویر مرتبط با محتوای این قدم را مدیریت کنید."}
            </p>

            {tab === "videos" && (
              <VideoListEditor
                videos={step.videos}
                onChange={(videos) => onChange({ videos })}
              />
            )}

            {tab === "research" && (
              <TextListEditor
                items={step.researches}
                onChange={(researches) => onChange({ researches })}
                placeholder="موضوع تحقیق را بنویسید..."
                addLabel="افزودن تحقیق"
              />
            )}

            {tab === "conference" && (
              <TextListEditor
                items={step.conferences}
                onChange={(conferences) => onChange({ conferences })}
                placeholder="مثلاً: تگ input با type=date"
                addLabel="افزودن مورد کنفرانس"
              />
            )}

            {tab === "project" && (
              <textarea
                value={step.project}
                onChange={(e) => onChange({ project: e.target.value })}
                rows={7}
                placeholder="توضیحات کامل پروژه را بنویسید..."
                className="w-full resize-y rounded-xl border border-white/[0.07] bg-black/20 p-3 text-xs leading-6 text-white outline-none placeholder:text-muted/60 focus:border-blue/50"
              />
            )}

            {tab === "notes" && (
              <textarea
                value={step.notes}
                onChange={(e) => onChange({ notes: e.target.value })}
                rows={7}
                placeholder={
                  "مثلاً:\nتا زمانی که پروژه انجام نشود، وارد قدم بعدی نمی‌شوید.\nقبل از کنفرانس حتماً نوت‌برداری کنید."
                }
                className="w-full resize-y rounded-xl border border-white/[0.07] bg-black/20 p-3 text-xs leading-7 text-white outline-none placeholder:text-muted/60 focus:border-blue/50"
              />
            )}

            {tab === "images" && (
              <StepImagesEditor
                images={step.images}
                onChange={(images) => onChange({ images })}
              />
            )}
          </div>

          <div className="mt-6 flex justify-end border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={onToggle}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-white/[0.07] px-4 text-xs text-muted transition hover:bg-white/[0.04] hover:text-white"
            >
              <FiCheck size={15} />
              بستن قدم
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function CreateCoursePage() {
  const router = useRouter();

  // Course
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Multiple images
  const [courseImages, setCourseImages] = useState<CourseImage[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);

  const [isPublished, setIsPublished] = useState(false);

  // Steps
  const [steps, setSteps] = useState<Step[]>([]);
  const [openStepId, setOpenStepId] = useState<string | null>(null);
  const [newStepId, setNewStepId] = useState<string | null>(null);

  // Submission
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const imagesRef = useRef<CourseImage[]>([]);
  const stepsRef = useRef<Step[]>([]);

  useEffect(() => {
    imagesRef.current = courseImages;
  }, [courseImages]);

  useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });

      stepsRef.current.forEach((step) => {
        step.images.forEach((image) => {
          URL.revokeObjectURL(image.preview);
        });
      });
    };
  }, []);

  /* ---------- steps ---------- */

  const addStep = () => {
    const step = createEmptyStep();
    setSteps((current) => [...current, step]);
    setOpenStepId(step.id);
    setNewStepId(step.id);
  };

  const updateStep = (id: string, patch: Partial<Step>) => {
    setSteps((current) =>
      current.map((step) => (step.id === id ? { ...step, ...patch } : step)),
    );
  };

  const deleteStep = (id: string) => {
    const step = steps.find((item) => item.id === id);

    step?.images.forEach((image) => {
      URL.revokeObjectURL(image.preview);
    });

    setSteps((current) => current.filter((step) => step.id !== id));
    setOpenStepId((current) => (current === id ? null : current));
    setNewStepId((current) => (current === id ? null : current));
  };

  const moveStep = (id: string, direction: -1 | 1) => {
    setSteps((current) => {
      const index = current.findIndex((step) => step.id === id);
      const target = index + direction;

      if (index < 0 || target < 0 || target >= current.length) return current;

      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];

      return next;
    });
  };

  const duplicateStep = (id: string) => {
    const source = steps.find((step) => step.id === id);
    if (!source) return;

    const copy: Step = {
      ...source,
      id: crypto.randomUUID(),
      title: source.title ? `${source.title} (کپی)` : "",
      videos: source.videos.map((video) => ({
        ...video,
        id: crypto.randomUUID(),
      })),
      researches: source.researches.map((research) => ({
        ...research,
        id: crypto.randomUUID(),
      })),
      conferences: source.conferences.map((conference) => ({
        ...conference,
        id: crypto.randomUUID(),
      })),
      images: source.images.map((image) => ({
        ...image,
        id: crypto.randomUUID(),
        preview: URL.createObjectURL(image.file),
      })),
    };

    setSteps((current) => {
      const index = current.findIndex((step) => step.id === id);
      const next = [...current];
      next.splice(index + 1, 0, copy);
      return next;
    });

    setOpenStepId(copy.id);
    setNewStepId(copy.id);
  };

  /* ---------- course cover image ---------- */

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    if (files.length === 0) return;

    setImageError(null);

    const file = files[0];

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError(`${file.name}: حجم تصویر نباید بیشتر از 5MB باشد`);
      event.target.value = "";
      return;
    }

    if (file.type !== "image/webp") {
      setImageError(`${file.name}: فقط فرمت WEBP مجاز است`);
      event.target.value = "";
      return;
    }

    const newImage: CourseImage = {
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
    };

    courseImages.forEach((image) => URL.revokeObjectURL(image.preview));
    setCourseImages([newImage]);

    if (files.length > 1) {
      setImageError("فقط اولین تصویر انتخاب شد؛ برای دوره تنها یک تصویر کاور مجاز است.");
    }

    event.target.value = "";
  };

  const removeImage = (id: string) => {
    setCourseImages((current) => {
      const image = current.find((item) => item.id === id);

      if (image) URL.revokeObjectURL(image.preview);

      return current.filter((item) => item.id !== id);
    });
  };

  /* ---------- validation ---------- */

  const stepsWithoutTitle = steps.filter((step) => !step.title.trim()).length;

  const problems = [
    !title.trim() && "نام دوره را وارد کنید",
    !description.trim() && "توضیحات دوره را بنویسید",
    courseImages.length === 0 && "تصویر کاور دوره را انتخاب کنید",
    stepsWithoutTitle > 0 && `${stepsWithoutTitle} قدم عنوان ندارد`,
  ].filter(Boolean) as string[];

  const canSubmit = problems.length === 0;

  /* ---------- submit ---------- */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit || submitting) return;

    const cover = courseImages[0]?.file;

    if (!cover) {
      setSubmitError("تصویر کاور الزامی است");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      await createCourse({
        title: title.trim(),
        description: description.trim(),
        isPublished,
        coverImage: cover,

        steps: steps.map((step) => ({
          id: step.id,
          title: step.title.trim(),
          description: step.description.trim(),
          project: step.project.trim(),
          notes: step.notes.trim(),
          isPublished: true,
          isFree: step.isFree,

          videos: step.videos
            .filter((video) => video.title.trim() && video.url.trim())
            .map((video) => ({
              id: video.id,
              title: video.title.trim(),
              url: video.url.trim(),
            })),

          researches: step.researches
            .filter((item) => item.text.trim())
            .map((item) => ({
              id: item.id,
              text: item.text.trim(),
            })),

          conferences: step.conferences
            .filter((item) => item.text.trim())
            .map((item) => ({
              id: item.id,
              text: item.text.trim(),
            })),

          images: step.images.map((image) => ({
            id: image.id,
            url: image.preview,
            file: image.file,
          })),
        })),
      });

      router.push("/admin/courses");
      router.refresh();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "ساخت دوره ناموفق بود",
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- prevent enter submit ---------- */

  const preventEnterSubmit = (event: KeyboardEvent<HTMLFormElement>) => {
    if (
      event.key === "Enter" &&
      (event.target as HTMLElement).tagName === "INPUT"
    ) {
      event.preventDefault();
    }
  };

  /* ---------- render ---------- */

  return (
    <main className="min-h-[100dvh] pb-0">
      <form
        onSubmit={handleSubmit}
        onKeyDown={preventEnterSubmit}
        className="mx-auto w-full max-w-6xl pb-0"
      >
        {/* Header */}
        <header className="mb-8">
          <Link
            href="/admin/courses"
            className="mb-5 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-white"
          >
            <FiArrowRight size={17} />
            بازگشت به دوره‌ها
          </Link>

          <p className="mb-1 text-xs text-muted">مدیریت دوره‌ها</p>

          <h1 className="text-2xl font-bold tracking-tight text-white">
            ایجاد دوره جدید
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
            اطلاعات دوره را وارد کنید و سپس قدم‌های آموزشی آن را بسازید.
          </p>
        </header>

        <div className="space-y-6">
          {/* Course Information */}
          <section className="rounded-[28px] border border-white/[0.07] bg-white/[0.025] p-5 backdrop-blur-xl sm:p-7">
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue/10 text-sky">
                <FiFileText size={19} />
              </div>

              <div>
                <h2 className="font-semibold text-white">اطلاعات دوره</h2>
                <p className="mt-1 text-xs text-muted">
                  اطلاعات اصلی دوره را وارد کنید.
                </p>
              </div>
            </div>

            <div className="space-y-7">
              {/* Title */}
              <div>
                <label className="mb-2.5 block text-sm font-medium text-white">
                  نام دوره
                </label>

                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثلاً: آموزش کامل HTML"
                  className={inputClass}
                />
              </div>

              {/* Description */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <label className="text-sm font-medium text-white">
                    توضیحات دوره
                  </label>

                  <span className="text-[11px] text-muted">
                    {description.length}/1000
                  </span>
                </div>

                <textarea
                  value={description}
                  maxLength={1000}
                  rows={7}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="توضیح کاملی درباره این دوره بنویسید..."
                  className="min-h-[180px] w-full resize-y rounded-2xl border border-white/[0.08] bg-black/20 p-4 text-sm leading-7 text-white outline-none transition placeholder:text-muted/60 focus:border-blue/60 focus:ring-4 focus:ring-blue/10"
                />

                <p className="mt-2 text-xs text-muted">
                  این توضیحات به دانشجو درباره محتوای کلی دوره نمایش داده
                  می‌شود.
                </p>
              </div>

              {/* Course Cover Image */}
              <div>
                <label className="mb-2.5 block text-sm font-medium text-white">
                  تصویر کاور دوره
                </label>

                {courseImages.length === 0 ? (
                  <label className="group relative flex min-h-[230px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/[0.12] bg-black/20 transition hover:border-blue/40 hover:bg-blue/[0.03]">
                    <div className="flex flex-col items-center px-5 text-center">
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue/10 text-sky">
                        <FiImage size={24} />
                      </div>

                      <p className="text-sm font-medium text-white">
                        تصویر کاور دوره را انتخاب کنید
                      </p>

                      <p className="mt-2 text-xs leading-6 text-muted">
                        فقط فرمت WEBP مجاز است.
                        <br />
                        حداکثر حجم تصویر 5MB
                      </p>
                    </div>

                    <input
                      type="file"
                      accept=".webp,image/webp"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                  </label>
                ) : (
                  <div className="space-y-3">
                    {courseImages.map((image) => (
                      <div
                        key={image.id}
                        className="group relative aspect-video max-h-[320px] overflow-hidden rounded-2xl border border-white/[0.08] bg-black/20"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={image.preview}
                          alt="تصویر کاور دوره"
                          className="h-full w-full object-cover"
                        />

                        <span className="absolute right-3 top-3 rounded-lg bg-blue px-2.5 py-1.5 text-[10px] font-medium text-white">
                          تصویر کاور
                        </span>

                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-2 bg-black/70 p-3 backdrop-blur-sm">
                          <label className="flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-white/[0.08] px-3 text-xs text-white transition hover:bg-blue">
                            <FiUpload size={14} />
                            جایگزینی تصویر
                            <input
                              type="file"
                              accept=".webp,image/webp"
                              className="hidden"
                              onChange={handleImageChange}
                            />
                          </label>

                          <button
                            type="button"
                            onClick={() => removeImage(image.id)}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-red-300 transition hover:bg-red-500/15"
                            aria-label="حذف تصویر کاور"
                          >
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {imageError && (
                  <p className="mt-2 text-xs leading-5 text-red-400">
                    {imageError}
                  </p>
                )}

              </div>
            </div>
          </section>

          {/* Steps */}
          <section className="rounded-[28px] border border-white/[0.07] bg-white/[0.025] p-5 backdrop-blur-xl sm:p-7">
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue/10 text-sky">
                  <FiList size={19} />
                </div>

                <div>
                  <h2 className="font-semibold text-white">قدم‌های دوره</h2>
                  <p className="mt-1 text-xs text-muted">
                    {steps.length === 0
                      ? "هنوز قدمی اضافه نشده است."
                      : `${steps.length} قدم برای این دوره ساخته شده است.`}
                  </p>
                </div>
              </div>

              {steps.length > 0 && (
                <button
                  type="button"
                  onClick={addStep}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue px-4 text-sm font-medium text-white shadow-[0_8px_24px_rgba(23,105,255,0.18)] transition-all hover:bg-blue/90 active:scale-[0.98]"
                >
                  <FiPlus size={17} />
                  افزودن قدم
                </button>
              )}
            </div>

            {steps.length === 0 ? (
              <button
                type="button"
                onClick={addStep}
                className="group w-full cursor-pointer rounded-2xl border border-dashed border-white/[0.09] bg-black/10 px-5 py-12 text-center transition hover:border-blue/40 hover:bg-blue/[0.03]"
              >
                <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-muted transition group-hover:bg-blue/10 group-hover:text-sky">
                  <FiPlus size={23} />
                </span>

                <span className="block text-sm font-semibold text-white">
                  اولین قدم را اضافه کنید
                </span>

                <span className="mx-auto mt-2 block max-w-sm text-xs leading-6 text-muted">
                  هر قدم می‌تواند ویدئو، تحقیق، کنفرانس، پروژه، تصاویر و نکات
                  جداگانه داشته باشد.
                </span>
              </button>
            ) : (
              <div className="space-y-3">
                {steps.map((step, index) => (
                  <StepCard
                    key={step.id}
                    step={step}
                    index={index}
                    total={steps.length}
                    isOpen={openStepId === step.id}
                    isNew={newStepId === step.id}
                    onToggle={() =>
                      setOpenStepId((current) =>
                        current === step.id ? null : step.id,
                      )
                    }
                    onChange={(patch) => updateStep(step.id, patch)}
                    onDelete={() => deleteStep(step.id)}
                    onDuplicate={() => duplicateStep(step.id)}
                    onMove={(direction) => moveStep(step.id, direction)}
                  />
                ))}

                <button
                  type="button"
                  onClick={addStep}
                  className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-white/[0.12] text-sm text-muted transition hover:border-blue/40 hover:bg-blue/[0.03] hover:text-white"
                >
                  <FiPlus size={17} />
                  افزودن قدم بعدی
                </button>
              </div>
            )}
          </section>

          {/* Publish */}
          <section className="rounded-[28px] border border-white/[0.07] bg-white/[0.025] p-5 backdrop-blur-xl sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                  <FiCheck size={19} />
                </div>

                <div>
                  <h2 className="font-semibold text-white">انتشار دوره</h2>
                  <p className="mt-1 max-w-xl text-xs leading-6 text-muted">
                    می‌توانید دوره را به صورت پیش‌نویس ذخیره کنید و بعداً منتشر
                    کنید.
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isPublished}
                onClick={() => setIsPublished((current) => !current)}
                className="flex cursor-pointer items-center gap-3 self-start sm:self-auto"
              >
                <span
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    isPublished ? "bg-blue" : "bg-white/[0.08]"
                  }`}
                >
                  <span
                    className={`absolute right-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      isPublished ? "-translate-x-5" : "translate-x-0"
                    }`}
                  />
                </span>

                <span className="text-sm text-white">
                  {isPublished ? "منتشر شود" : "پیش‌نویس"}
                </span>
              </button>
            </div>
          </section>

          {/* Submit summary */}
          <section className="sticky bottom-1 z-20 rounded-[28px] border border-blue/20 bg-[#0b1220]/90 p-5 backdrop-blur-xl sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-white">
                  {canSubmit ? "دوره آماده ساخت است" : "برای ساخت دوره:"}
                </h2>

                {canSubmit ? (
                  <p className="mt-1.5 text-xs leading-6 text-muted">
                    {steps.length > 0
                      ? `${steps.length} قدم برای این دوره ساخته شده است.`
                      : "هنوز قدمی اضافه نشده؛ بعداً هم می‌توانید اضافه کنید."}
                  </p>
                ) : (
                  <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-amber-300">
                    {problems.map((problem) => (
                      <li key={problem} className="flex items-center gap-1.5">
                        <FiAlertCircle size={12} />
                        {problem}
                      </li>
                    ))}
                  </ul>
                )}

                {submitError && (
                  <p className="mt-2 text-xs text-rose-400">{submitError}</p>
                )}
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <Link
                  href="/admin/courses"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-white/[0.07] px-5 text-sm text-muted transition hover:bg-white/[0.04] hover:text-white"
                >
                  انصراف
                </Link>

                <button
                  type="submit"
                  disabled={!canSubmit || submitting}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue px-6 text-sm font-medium text-white shadow-[0_8px_24px_rgba(23,105,255,0.18)] transition hover:bg-blue/90 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40"
                >
                  <FiCheck size={17} />

                  {submitting
                    ? "در حال ساخت..."
                    : isPublished
                      ? "ساخت و انتشار دوره"
                      : "ساخت دوره"}
                </button>
              </div>
            </div>
          </section>
        </div>
      </form>
    </main>
  );
}
