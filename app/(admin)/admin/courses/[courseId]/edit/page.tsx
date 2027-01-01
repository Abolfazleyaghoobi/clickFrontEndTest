"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCheck,
  FiChevronDown,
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

import {
  getCourse,
  updateCourse,
  deleteStep as deleteStepApi,
  deleteLink,
  deleteResearch,
  deleteConference,
  deleteImage,
} from "../../_services/courses.service";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_STEP_IMAGES = 10;

type TabKey = "videos" | "research" | "conference" | "project" | "notes";

type VideoItem = {
  id: string;
  serverId?: string;
  title: string;
  url: string;
};

type TextItem = {
  id: string;
  serverId?: string;
  text: string;
};

type StepImage = {
  id: string;
  serverId?: string;
  url: string;
  file?: File;
};

type Step = {
  id: string;
  serverId?: string;
  title: string;
  description: string;
  videos: VideoItem[];
  researches: TextItem[];
  conferences: TextItem[];
  project: string;
  notes: string;
  isPublished: boolean;
  isFree: boolean;
  images: StepImage[];
};

type CourseData = {
  id: string;
  title: string;
  description: string;
  image: string;
  isPublished: boolean;
  steps: Step[];
};

const TABS: {
  key: TabKey;
  label: string;
  icon: IconType;
}[] = [
  { key: "videos", label: "ویدئوها", icon: FiVideo },
  { key: "research", label: "تحقیق", icon: FiSearch },
  { key: "conference", label: "کنفرانس", icon: FiUsers },
  { key: "project", label: "پروژه", icon: FiFileText },
  { key: "notes", label: "توجه و قوانین", icon: FiAlertCircle },
];

const inputClass =
  "h-12 w-full min-w-0 rounded-2xl border border-white/[0.08] bg-black/20 px-4 text-sm text-white outline-none transition placeholder:text-muted/60 focus:border-blue/60 focus:ring-4 focus:ring-blue/10";

const smallInputClass =
  "h-11 w-full min-w-0 rounded-xl border border-white/[0.07] bg-black/20 px-3 text-xs text-white outline-none transition placeholder:text-muted/60 focus:border-blue/50";

const createId = () => crypto.randomUUID();

function mapStep(step: Step): Step {
  return {
    ...step,
    id: step.id || createId(),
    isFree: step.isFree ?? false,
    videos: step.videos ?? [],
    researches: step.researches ?? [],
    conferences: step.conferences ?? [],
    images: step.images ?? [],
  };
}

function countItems(step: Step, key: TabKey) {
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
  }
}

function TextListEditor({
  items,
  onChange,
  placeholder,
  addLabel,
  onDelete,
}: {
  items: TextItem[];
  onChange: (items: TextItem[]) => void;
  placeholder: string;
  addLabel: string;
  onDelete: (item: TextItem) => Promise<void>;
}) {
  const [deleting, setDeleting] = useState<string | null>(null);

  const remove = async (item: TextItem) => {
    if (deleting) return;

    setDeleting(item.id);

    try {
      await onDelete(item);
      onChange(items.filter((current) => current.id !== item.id));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="min-w-0 space-y-3">
      {items.length === 0 && (
        <p className="rounded-xl border border-dashed border-white/[0.08] px-4 py-5 text-center text-xs text-muted">
          هنوز موردی اضافه نشده است.
        </p>
      )}

      {items.map((item, index) => (
        <div key={item.id} className="flex min-w-0 items-center gap-2">
          <span className="w-5 shrink-0 text-center text-xs text-muted">
            {index + 1}
          </span>

          <input
            value={item.text}
            onChange={(event) =>
              onChange(
                items.map((current) =>
                  current.id === item.id
                    ? { ...current, text: event.target.value }
                    : current,
                ),
              )
            }
            placeholder={placeholder}
            className={smallInputClass}
          />

          <button
            type="button"
            disabled={deleting === item.id}
            onClick={() => void remove(item)}
            aria-label="حذف"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
          >
            <FiTrash2 size={15} />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...items, { id: createId(), text: "" }])}
        className="inline-flex items-center gap-2 rounded-lg px-1 py-2 text-xs font-medium text-sky transition hover:text-white"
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
  onDelete,
}: {
  videos: VideoItem[];
  onChange: (items: VideoItem[]) => void;
  onDelete: (item: VideoItem) => Promise<void>;
}) {
  const [deleting, setDeleting] = useState<string | null>(null);

  const remove = async (video: VideoItem) => {
    if (deleting) return;

    setDeleting(video.id);

    try {
      await onDelete(video);
      onChange(videos.filter((item) => item.id !== video.id));
    } finally {
      setDeleting(null);
    }
  };

  const update = (id: string, field: "title" | "url", value: string) => {
    onChange(
      videos.map((video) =>
        video.id === id ? { ...video, [field]: value } : video,
      ),
    );
  };

  return (
    <div className="min-w-0 space-y-3">
      {videos.length === 0 && (
        <p className="rounded-xl border border-dashed border-white/[0.08] px-4 py-5 text-center text-xs text-muted">
          هنوز ویدئویی اضافه نشده است.
        </p>
      )}

      {videos.map((video, index) => (
        <div
          key={video.id}
          className="min-w-0 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-xs text-muted">ویدئوی {index + 1}</span>

            <button
              type="button"
              disabled={deleting === video.id}
              onClick={() => void remove(video)}
              aria-label="حذف ویدئو"
              className="text-muted transition hover:text-red-400 disabled:opacity-40"
            >
              <FiTrash2 size={15} />
            </button>
          </div>

          <div className="grid min-w-0 gap-3">
            <input
              value={video.title}
              onChange={(event) =>
                update(video.id, "title", event.target.value)
              }
              placeholder="عنوان ویدئو"
              className={smallInputClass}
            />

            <div className="relative min-w-0">
              <FiLink
                size={15}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                dir="ltr"
                value={video.url}
                onChange={(event) =>
                  update(video.id, "url", event.target.value)
                }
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
          onChange([...videos, { id: createId(), title: "", url: "" }])
        }
        className="inline-flex items-center gap-2 rounded-lg px-1 py-2 text-xs font-medium text-sky transition hover:text-white"
      >
        <FiPlus size={15} />
        افزودن ویدئو
      </button>
    </div>
  );
}

function StepCard({
  step,
  index,
  total,
  isOpen,
  onToggle,
  onChange,
  onDelete,
  onMove,
  onDeleteVideo,
  onDeleteResearch,
  onDeleteConference,
  onDeleteImage,
}: {
  step: Step;
  index: number;
  total: number;
  isOpen: boolean;
  onToggle: () => void;
  onChange: (patch: Partial<Step>) => void;
  onDelete: () => Promise<void>;
  onMove: (direction: -1 | 1) => void;
  onDeleteVideo: (item: VideoItem) => Promise<void>;
  onDeleteResearch: (item: TextItem) => Promise<void>;
  onDeleteConference: (item: TextItem) => Promise<void>;
  onDeleteImage: (item: StepImage) => Promise<void>;
}) {
  const [tab, setTab] = useState<TabKey>("videos");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [imageDeleteError, setImageDeleteError] = useState<string | null>(null);
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null);

  const activeTab = TABS.find((item) => item.key === tab)!;

  const removeStep = async () => {
    if (deleting) return;

    setDeleting(true);

    try {
      await onDelete();
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const removeImage = async (image: StepImage) => {
    if (deletingImageId) return;

    setImageDeleteError(null);
    setDeletingImageId(image.id);

    try {
      await onDeleteImage(image);

      onChange({
        images: step.images.filter((item) => item.id !== image.id),
      });
    } catch (error) {
      setImageDeleteError(
        error instanceof Error ? error.message : "حذف تصویر ناموفق بود.",
      );
    } finally {
      setDeletingImageId(null);
    }
  };

  return (
    <section
      className={`min-w-0 overflow-hidden rounded-2xl border transition-colors ${
        isOpen
          ? "border-blue/30 bg-blue/[0.03]"
          : "border-white/[0.07] bg-black/15 hover:border-white/[0.12]"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2 p-3 sm:p-4">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          className="flex min-w-0 flex-1 items-center gap-3 text-right"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue/10 text-sm font-bold text-sky">
            {String(index + 1).padStart(2, "0")}
          </span>

          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">
              {step.title.trim() || "قدم بدون عنوان"}
            </span>

            <span className="mt-1 block truncate text-[11px] text-muted">
              {step.videos.length} ویدئو · {step.researches.length} تحقیق ·{" "}
              {step.conferences.length} کنفرانس · {step.images.length} تصویر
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
            disabled={index === 0}
            onClick={() => onMove(-1)}
            aria-label="انتقال به بالا"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
          >
            ↑
          </button>

          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            aria-label="انتقال به پایین"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
          >
            ↓
          </button>

          {confirmDelete ? (
            <button
              type="button"
              disabled={deleting}
              onClick={() => void removeStep()}
              className="h-9 rounded-xl bg-red-500/15 px-3 text-xs text-red-300 hover:bg-red-500/25 disabled:opacity-40"
            >
              {deleting ? "در حال حذف..." : "تأیید حذف"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label="حذف قدم"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition hover:bg-red-500/10 hover:text-red-400"
            >
              <FiTrash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="min-w-0 border-t border-white/[0.06] p-4 sm:p-6">
          <div className="grid min-w-0 gap-5 lg:grid-cols-2">
            <div className="min-w-0">
              <label className="mb-2.5 block text-sm font-medium text-white">
                عنوان قدم
              </label>

              <input
                value={step.title}
                onChange={(event) => onChange({ title: event.target.value })}
                placeholder="عنوان قدم"
                className={inputClass}
              />
            </div>

            <div className="min-w-0">
              <label className="mb-2.5 block text-sm font-medium text-white">
                توضیح قدم
              </label>

              <input
                value={step.description}
                onChange={(event) =>
                  onChange({ description: event.target.value })
                }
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

          <div className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {TABS.map((item) => {
              const Icon = item.icon;
              const selected = tab === item.key;
              const count = countItems(step, item.key);

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`flex min-w-0 items-center justify-center gap-2 rounded-xl border px-2 py-3 text-xs transition ${
                    selected
                      ? "border-blue/30 bg-blue/10 text-white"
                      : "border-white/[0.06] text-muted hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <Icon size={15} />
                  <span className="truncate">{item.label}</span>
                  {count > 0 && (
                    <span className="text-[10px] text-sky">{count}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-5 min-w-0">
            <p className="mb-4 text-[11px] text-muted">
              {activeTab.label} این قدم را مدیریت کنید.
            </p>

            {tab === "videos" && (
              <VideoListEditor
                videos={step.videos}
                onChange={(videos) => onChange({ videos })}
                onDelete={onDeleteVideo}
              />
            )}

            {tab === "research" && (
              <TextListEditor
                items={step.researches}
                onChange={(researches) => onChange({ researches })}
                placeholder="موضوع تحقیق را بنویسید..."
                addLabel="افزودن تحقیق"
                onDelete={onDeleteResearch}
              />
            )}

            {tab === "conference" && (
              <TextListEditor
                items={step.conferences}
                onChange={(conferences) => onChange({ conferences })}
                placeholder="موضوع کنفرانس را بنویسید..."
                addLabel="افزودن مورد کنفرانس"
                onDelete={onDeleteConference}
              />
            )}

            {tab === "project" && (
              <textarea
                value={step.project}
                onChange={(event) => onChange({ project: event.target.value })}
                rows={7}
                placeholder="توضیحات کامل پروژه را بنویسید..."
                className="w-full min-w-0 resize-y rounded-xl border border-white/[0.07] bg-black/20 p-3 text-xs leading-7 text-white outline-none placeholder:text-muted/60 focus:border-blue/50"
              />
            )}

            {tab === "notes" && (
              <textarea
                value={step.notes}
                onChange={(event) => onChange({ notes: event.target.value })}
                rows={7}
                placeholder="نکات مهم و قوانین این قدم..."
                className="w-full min-w-0 resize-y rounded-xl border border-white/[0.07] bg-black/20 p-3 text-xs leading-7 text-white outline-none placeholder:text-muted/60 focus:border-blue/50"
              />
            )}
          </div>

          {step.images.length > 0 && (
            <div className="mt-6 border-t border-white/[0.06] pt-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-white">تصاویر این قدم</p>

                <span className="text-[11px] text-muted">
                  {step.images.length} / {MAX_STEP_IMAGES}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {step.images.map((image) => (
                  <div
                    key={image.id}
                    className="relative aspect-square overflow-hidden rounded-xl border border-white/[0.08]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.url}
                      alt="تصویر قدم"
                      className="h-full w-full object-cover"
                    />

                    {image.file && (
                      <span className="absolute bottom-2 right-2 rounded-md bg-sky px-2 py-0.5 text-[10px] font-bold text-black">
                        جدید (ذخیره نشده)
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={deletingImageId === image.id}
                      onClick={() => void removeImage(image)}
                      className="absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-black/70 text-red-300 hover:bg-red-500/20 disabled:opacity-40"
                      aria-label="حذف تصویر"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {imageDeleteError && (
                <p className="mt-3 text-xs text-red-400">{imageDeleteError}</p>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default function EditCoursePage() {
  const params = useParams<{ courseId: string }>();
  const router = useRouter();

  const courseId = String(params.courseId);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [isPublished, setIsPublished] = useState(false);

  const [steps, setSteps] = useState<Step[]>([]);
  const [openStepId, setOpenStepId] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const [deletingIds, setDeletingIds] = useState<string[]>([]);

  const coverPreviewRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setLoadError(null);

      try {
        const course = await getCourse(courseId);

        if (!active) return;

        if (!course) {
          setLoadError("دوره موردنظر پیدا نشد.");
          return;
        }

        const data = course as unknown as CourseData;

        setTitle(data.title ?? "");
        setDescription(data.description ?? "");
        setCoverImage(data.image ?? "");
        setIsPublished(Boolean(data.isPublished));
        setSteps((data.steps ?? []).map(mapStep));
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "دریافت اطلاعات دوره ناموفق بود.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;

      if (coverPreviewRef.current) {
        URL.revokeObjectURL(coverPreviewRef.current);
      }
    };
  }, [courseId]);

  const addStep = () => {
    const step: Step = {
      id: createId(),
      title: "",
      description: "",
      videos: [],
      researches: [],
      conferences: [],
      project: "",
      notes: "",
      isPublished: true,
      isFree: false,
      images: [],
    };

    setSteps((current) => [...current, step]);
    setOpenStepId(step.id);
  };

  const updateStep = (id: string, patch: Partial<Step>) => {
    setSteps((current) =>
      current.map((step) => (step.id === id ? { ...step, ...patch } : step)),
    );
  };

  const removeFromServer = async (
    key: string,
    action: () => Promise<unknown>,
  ) => {
    if (deletingIds.includes(key)) return false;

    setDeletingIds((current) => [...current, key]);

    try {
      await action();
      return true;
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "حذف آیتم ناموفق بود.",
      );
      return false;
    } finally {
      setDeletingIds((current) => current.filter((id) => id !== key));
    }
  };

  const removeStep = async (step: Step) => {
    if (step.serverId) {
      const success = await removeFromServer(step.id, () =>
        deleteStepApi(courseId, step.serverId!),
      );

      if (!success) return;
    }

    // Free blob previews of unsaved images
    step.images.forEach((image) => {
      if (image.url.startsWith("blob:")) {
        URL.revokeObjectURL(image.url);
      }
    });

    setSteps((current) => current.filter((item) => item.id !== step.id));

    setOpenStepId((current) => (current === step.id ? null : current));
  };

  const removeVideo = async (step: Step, item: VideoItem) => {
    if (!item.serverId || !step.serverId) return;

    await deleteLink(step.serverId, item.serverId);
  };

  const removeResearch = async (step: Step, item: TextItem) => {
    if (!item.serverId || !step.serverId) return;

    await deleteResearch(step.serverId, item.serverId);
  };

  const removeConference = async (step: Step, item: TextItem) => {
    if (!item.serverId || !step.serverId) return;

    await deleteConference(step.serverId, item.serverId);
  };

  const removeImage = async (step: Step, item: StepImage) => {
    // Local (unsaved) image: nothing on the server, just free the preview URL
    if (!item.serverId || !step.serverId) {
      if (item.url.startsWith("blob:")) {
        URL.revokeObjectURL(item.url);
      }

      return;
    }

    await deleteImage(step.serverId, item.serverId);
  };

  const moveStep = (id: string, direction: -1 | 1) => {
    setSteps((current) => {
      const index = current.findIndex((step) => step.id === id);
      const target = index + direction;

      if (index < 0 || target < 0 || target >= current.length) {
        return current;
      }

      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];

      return next;
    });
  };

  const handleCoverChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setImageError(null);

    if (file.type !== "image/webp") {
      setImageError("فقط تصویر WEBP مجاز است.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("حجم تصویر نباید بیشتر از 5MB باشد.");
      event.target.value = "";
      return;
    }

    if (coverPreviewRef.current) {
      URL.revokeObjectURL(coverPreviewRef.current);
    }

    const preview = URL.createObjectURL(file);
    coverPreviewRef.current = preview;

    setCoverImage(preview);
    setCoverFile(file);

    event.target.value = "";
  };

  const handleStepImages = (
    stepId: string,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.target.files ?? []);

    if (!files.length) return;

    const target = steps.find((step) => step.id === stepId);
    const available = Math.max(
      0,
      MAX_STEP_IMAGES - (target?.images.length ?? 0),
    );

    const validImages: StepImage[] = [];
    const errors: string[] = [];

    files.forEach((file) => {
      if (file.type !== "image/webp") {
        errors.push(`${file.name}: فقط WEBP مجاز است`);
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        errors.push(`${file.name}: حجم بیشتر از 5MB`);
        return;
      }

      if (validImages.length >= available) {
        errors.push(
          `${file.name}: حداکثر ${MAX_STEP_IMAGES} تصویر برای هر قدم مجاز است`,
        );
        return;
      }

      validImages.push({
        id: createId(),
        url: URL.createObjectURL(file),
        file,
      });
    });

    setImageError(errors.length ? errors.join("، ") : null);

    if (validImages.length) {
      setSteps((current) =>
        current.map((step) =>
          step.id === stepId
            ? { ...step, images: [...step.images, ...validImages] }
            : step,
        ),
      );
    }

    event.target.value = "";
  };

  const stepsWithoutTitle = steps.filter((step) => !step.title.trim()).length;

  const problems = [
    !title.trim() && "نام دوره را وارد کنید",
    !description.trim() && "توضیحات دوره را بنویسید",
    stepsWithoutTitle > 0 && `${stepsWithoutTitle} قدم عنوان ندارد`,
  ].filter(Boolean) as string[];

  const canSubmit = problems.length === 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit || submitting) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        isPublished,
        ...(coverFile ? { coverImage: coverFile } : {}),
        steps: steps.map((step) => ({
          id: step.id,
          ...(step.serverId ? { serverId: step.serverId } : {}),
          title: step.title.trim(),
          description: step.description.trim(),
          project: step.project.trim(),
          notes: step.notes.trim(),
          isPublished: step.isPublished,
          isFree: step.isFree,

          videos: step.videos
            .filter((item) => item.title.trim() && item.url.trim())
            .map((item) => ({
              id: item.id,
              ...(item.serverId ? { serverId: item.serverId } : {}),
              title: item.title.trim(),
              url: item.url.trim(),
            })),

          researches: step.researches
            .filter((item) => item.text.trim())
            .map((item) => ({
              id: item.id,
              ...(item.serverId ? { serverId: item.serverId } : {}),
              text: item.text.trim(),
            })),

          conferences: step.conferences
            .filter((item) => item.text.trim())
            .map((item) => ({
              id: item.id,
              ...(item.serverId ? { serverId: item.serverId } : {}),
              text: item.text.trim(),
            })),

          images: step.images.map((image) => ({
            id: image.id,
            ...(image.serverId ? { serverId: image.serverId } : {}),
            url: image.url,
            ...(image.file ? { file: image.file } : {}),
          })),
        })),
      };

      await updateCourse(
        courseId,
        payload as Parameters<typeof updateCourse>[1],
      );

      router.push("/admin/courses");
      router.refresh();
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "ذخیره تغییرات ناموفق بود.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-blue/20 border-t-blue" />
          <p className="text-sm text-muted">در حال دریافت اطلاعات دوره...</p>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="mx-auto max-w-4xl py-16 text-center">
        <FiAlertCircle className="mx-auto mb-4 text-3xl text-red-400" />
        <p className="text-sm text-white">{loadError}</p>

        <Link
          href="/admin/courses"
          className="mt-5 inline-flex items-center gap-2 text-sm text-sky hover:text-white"
        >
          <FiArrowRight />
          بازگشت به دوره‌ها
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-[100dvh] min-w-0 pb-8">
      <form
        onSubmit={handleSubmit}
        className="mx-auto w-full max-w-6xl space-y-6"
      >
        <header className="mb-8 min-w-0">
          <Link
            href="/admin/courses"
            className="mb-5 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-white"
          >
            <FiArrowRight size={17} />
            بازگشت به دوره‌ها
          </Link>

          <h1 className="text-2xl font-bold tracking-tight text-white">
            ویرایش دوره
          </h1>

          <p className="mt-2 text-sm leading-7 text-muted">
            اطلاعات دوره و قدم‌های آموزشی آن را ویرایش کنید.
          </p>
        </header>

        {/* Course information */}
        <section className="min-w-0 rounded-[28px] border border-white/[0.07] bg-white/[0.025] p-4 backdrop-blur-xl sm:p-7">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue/10 text-sky">
              <FiFileText size={19} />
            </div>

            <div>
              <h2 className="font-semibold text-white">اطلاعات دوره</h2>
              <p className="mt-1 text-xs text-muted">
                اطلاعات اصلی دوره را ویرایش کنید.
              </p>
            </div>
          </div>

          <div className="space-y-7">
            <div>
              <label className="mb-2.5 block text-sm font-medium text-white">
                نام دوره
              </label>

              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="نام دوره"
                className={inputClass}
              />
            </div>

            <div>
              <div className="mb-2.5 flex items-center justify-between gap-3">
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
                onChange={(event) => setDescription(event.target.value)}
                placeholder="توضیحات دوره..."
                className="min-h-[180px] w-full min-w-0 resize-y rounded-2xl border border-white/[0.08] bg-black/20 p-4 text-sm leading-7 text-white outline-none transition placeholder:text-muted/60 focus:border-blue/60 focus:ring-4 focus:ring-blue/10"
              />
            </div>

            <div>
              <label className="mb-2.5 block text-sm font-medium text-white">
                تصویر کاور دوره
              </label>

              <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start">
                {coverImage ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-black/20 sm:w-64">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverImage}
                      alt="تصویر کاور دوره"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center rounded-2xl border border-dashed border-white/[0.12] bg-black/20 text-muted sm:w-64">
                    <FiImage size={30} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <label className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.12] text-xs text-muted transition hover:border-blue/40 hover:bg-blue/[0.03] hover:text-white">
                    <FiUpload size={15} />
                    انتخاب تصویر جدید
                    <input
                      type="file"
                      accept=".webp,image/webp"
                      className="hidden"
                      onChange={handleCoverChange}
                    />
                  </label>

                  <p className="mt-2 text-[11px] leading-6 text-muted">
                    فرمت مجاز WEBP و حداکثر حجم 5MB است. اگر تصویر جدیدی انتخاب
                    نکنید، تصویر فعلی حفظ می‌شود.
                  </p>
                </div>
              </div>

              {imageError && (
                <p className="mt-2 text-xs leading-5 text-red-400">
                  {imageError}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Steps */}
        <section className="min-w-0 rounded-[28px] border border-white/[0.07] bg-white/[0.025] p-4 backdrop-blur-xl sm:p-7">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue/10 text-sky">
                <FiList size={19} />
              </div>

              <div>
                <h2 className="font-semibold text-white">قدم‌های دوره</h2>
                <p className="mt-1 text-xs text-muted">
                  {steps.length} قدم در این دوره وجود دارد.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={addStep}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue px-4 text-sm font-medium text-white transition hover:bg-blue/90"
            >
              <FiPlus size={17} />
              افزودن قدم
            </button>
          </div>

          {steps.length === 0 ? (
            <button
              type="button"
              onClick={addStep}
              className="w-full rounded-2xl border border-dashed border-white/[0.09] bg-black/10 px-5 py-12 text-center transition hover:border-blue/40 hover:bg-blue/[0.03]"
            >
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04] text-muted">
                <FiPlus size={23} />
              </span>

              <span className="block text-sm font-semibold text-white">
                اولین قدم را اضافه کنید
              </span>

              <span className="mt-2 block text-xs text-muted">
                برای این دوره قدم آموزشی بسازید.
              </span>
            </button>
          ) : (
            <div className="min-w-0 space-y-3">
              {steps.map((step, index) => (
                <div key={step.id} className="min-w-0">
                  <StepCard
                    step={step}
                    index={index}
                    total={steps.length}
                    isOpen={openStepId === step.id}
                    onToggle={() =>
                      setOpenStepId((current) =>
                        current === step.id ? null : step.id,
                      )
                    }
                    onChange={(patch) => updateStep(step.id, patch)}
                    onDelete={() => removeStep(step)}
                    onMove={(direction) => moveStep(step.id, direction)}
                    onDeleteVideo={(item) => removeVideo(step, item)}
                    onDeleteResearch={(item) => removeResearch(step, item)}
                    onDeleteConference={(item) => removeConference(step, item)}
                    onDeleteImage={(item) => removeImage(step, item)}
                  />

                  <div className="mt-2">
                    <label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.08] text-xs text-muted transition hover:border-blue/40 hover:text-white">
                      <FiImage size={15} />
                      افزودن تصویر به این قدم
                      <input
                        type="file"
                        accept=".webp,image/webp"
                        multiple
                        className="hidden"
                        onChange={(event) => handleStepImages(step.id, event)}
                      />
                    </label>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addStep}
                className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/[0.12] text-sm text-muted transition hover:border-blue/40 hover:bg-blue/[0.03] hover:text-white"
              >
                <FiPlus size={17} />
                افزودن قدم بعدی
              </button>
            </div>
          )}
        </section>

        {/* Publish */}
        <section className="min-w-0 rounded-[28px] border border-white/[0.07] bg-white/[0.025] p-4 backdrop-blur-xl sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <FiCheck size={19} />
              </div>

              <div>
                <h2 className="font-semibold text-white">وضعیت انتشار</h2>
                <p className="mt-1 max-w-xl text-xs leading-6 text-muted">
                  می‌توانید دوره را منتشر کنید یا به صورت پیش‌نویس نگه دارید.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isPublished}
              onClick={() => setIsPublished((current) => !current)}
              className="flex items-center gap-3 self-start sm:self-auto"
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
                {isPublished ? "منتشر شده" : "پیش‌نویس"}
              </span>
            </button>
          </div>
        </section>

        {/* Save */}
        <section className="sticky bottom-1 z-20 min-w-0 rounded-[24px] border border-blue/20 bg-[#0b1220]/95 p-4 backdrop-blur-xl sm:p-6">
          <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white">
                {canSubmit
                  ? "تغییرات آماده ذخیره هستند"
                  : "برای ذخیره تغییرات:"}
              </h2>

              {!canSubmit && (
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-amber-300">
                  {problems.map((problem) => (
                    <li key={problem} className="flex items-center gap-1.5">
                      <FiAlertCircle size={12} />
                      {problem}
                    </li>
                  ))}
                </ul>
              )}

              {submitError && (
                <p className="mt-2 break-words text-xs text-rose-400">
                  {submitError}
                </p>
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
              <Link
                href="/admin/courses"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-white/[0.07] px-5 text-sm text-muted transition hover:bg-white/[0.04] hover:text-white"
              >
                انصراف
              </Link>

              <button
                type="submit"
                disabled={!canSubmit || submitting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue px-6 text-sm font-medium text-white transition hover:bg-blue/90 disabled:pointer-events-none disabled:opacity-40"
              >
                <FiCheck size={17} />
                {submitting ? "در حال ذخیره..." : "ذخیره تغییرات"}
              </button>
            </div>
          </div>
        </section>
      </form>
    </main>
  );
}
