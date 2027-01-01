"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiArrowDown,
  FiArrowRight,
  FiArrowUp,
  FiBookOpen,
  FiCheck,
  FiChevronDown,
  FiCopy,
  FiEdit3,
  FiFileText,
  FiImage,
  FiLink,
  FiList,
  FiLoader,
  FiPlus,
  FiSearch,
  FiSettings,
  FiTrash2,
  FiUsers,
  FiVideo,
  FiX,
} from "react-icons/fi";
import type { IconType } from "react-icons";

import {
  deleteConference,
  deleteLink,
  deleteResearch,
  deleteStep,
  getCourse,
  updateCourse,
} from "../_services/courses.service";
import {
  deleteStepImage,
  uploadStepImages,
} from "../_services/step-images.service";
import type { Course, Step, TextItem, VideoItem } from "../_types/course.types";

/* ------------------------------------------------------------------ */
/* Types & constants                                                   */
/* ------------------------------------------------------------------ */

type StepFilter = "all" | "published" | "draft";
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
  hint: string;
}[] = [
  {
    key: "videos",
    label: "ویدئوها",
    icon: FiVideo,
    tone: "bg-blue-500/10 text-sky-300",
    hint: "ویدئوهای آموزشی این قدم را با عنوان و لینک اضافه کنید.",
  },
  {
    key: "research",
    label: "تحقیق",
    icon: FiSearch,
    tone: "bg-purple-500/10 text-purple-300",
    hint: "موضوعاتی که دانشجو باید درباره‌شان تحقیق کند.",
  },
  {
    key: "conference",
    label: "کنفرانس",
    icon: FiUsers,
    tone: "bg-amber-400/10 text-amber-300",
    hint: "مواردی که دانشجو باید در کنفرانس ارائه دهد.",
  },
  {
    key: "project",
    label: "پروژه",
    icon: FiFileText,
    tone: "bg-emerald-400/10 text-emerald-300",
    hint: "شرح پروژه‌ای که دانشجو باید انجام دهد.",
  },
  {
    key: "notes",
    label: "توجه و قوانین",
    icon: FiAlertCircle,
    tone: "bg-red-400/10 text-red-300",
    hint: "نکات، قوانین و هشدارهای مهم این قدم.",
  },
  {
    key: "images",
    label: "تصاویر",
    icon: FiImage,
    tone: "bg-pink-400/10 text-pink-300",
    hint: "تصاویر مرتبط با این قدم را انتخاب و مدیریت کنید.",
  },
];

const inputClass =
  "h-12 w-full rounded-xl border border-slate-500/25 bg-slate-800/60 px-4 text-sm text-slate-50 outline-none transition placeholder:text-slate-400/60 focus:border-blue-400/60 focus:ring-4 focus:ring-blue-400/10";

const smallInputClass =
  "h-11 w-full rounded-xl border border-slate-500/25 bg-slate-800/60 px-3 text-xs text-slate-50 outline-none transition placeholder:text-slate-400/60 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/10";

const uid = () => crypto.randomUUID();

const createEmptyStep = (): Step => ({
  id: uid(),
  title: "",
  description: "",
  videos: [],
  researches: [],
  conferences: [],
  project: "",
  notes: "",
  isPublished: false,
  images: [],
});

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

type EditorState = {
  mode: "create" | "edit";
  stepId?: string;
} | null;

export default function CourseManagementPage() {
  const params = useParams<{ courseId: string }>();
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StepFilter>("all");
  const [openStepId, setOpenStepId] = useState<string | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);

  const [editor, setEditor] = useState<EditorState>(null);
  const [stepForm, setStepForm] = useState<Step>(() => createEmptyStep());
  const [stepBaseline, setStepBaseline] = useState("");
  const [savingStep, setSavingStep] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  /* ---------- navigation ---------- */

  const goToEditPage = () => {
    router.push(`/admin/courses/${params.courseId}/edit`);
  };

  /* ---------- load ---------- */

  useEffect(() => {
    let cancelled = false;

    getCourse(params.courseId)
      .then((data) => {
        if (cancelled) return;

        if (!data) {
          setLoadError("دوره‌ای با این شناسه وجود ندارد.");
        } else {
          setLoadError(null);
          setCourse(data);
        }
      })
      .catch((err) => {
        if (cancelled) return;

        setLoadError(
          err instanceof Error
            ? err.message
            : "دریافت اطلاعات دوره ناموفق بود.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [params.courseId]);

  /* ---------- toast / highlight timers ---------- */

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!highlightId) return;

    const timer = setTimeout(() => setHighlightId(null), 2500);
    return () => clearTimeout(timer);
  }, [highlightId]);

  /* ---------- filtered steps ---------- */

  const filteredSteps = useMemo(() => {
    if (!course) return [];

    const q = search.trim().toLowerCase();

    return course.steps.filter((step) => {
      const matchesSearch =
        !q ||
        step.title.toLowerCase().includes(q) ||
        step.description.toLowerCase().includes(q);

      const matchesFilter =
        filter === "all" ||
        (filter === "published" ? step.isPublished : !step.isPublished);

      return matchesSearch && matchesFilter;
    });
  }, [course, search, filter]);

  /* ---------- loading states ---------- */

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center gap-3 text-white/50">
        <FiLoader className="animate-spin" size={20} />
        در حال دریافت اطلاعات دوره...
      </main>
    );
  }

  if (loadError || !course) {
    return (
      <main className="min-h-[100dvh]">
        <div className="mx-auto flex min-h-[70vh] w-full max-w-5xl items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-600/30 bg-slate-800/40 text-slate-400">
              <FiBookOpen size={25} />
            </div>

            <h1 className="text-xl font-bold text-white">دوره پیدا نشد</h1>

            <p className="mt-2 text-sm text-muted">
              {loadError ?? "دوره‌ای با این شناسه وجود ندارد."}
            </p>

            <Link
              href="/admin/courses"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-blue px-4 text-sm text-white"
            >
              <FiArrowRight size={16} />
              بازگشت به دوره‌ها
            </Link>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- derived ---------- */

  const publishedCount = course.steps.filter((step) => step.isPublished).length;
  const draftCount = course.steps.length - publishedCount;

  const totalVideos = course.steps.reduce(
    (total, step) => total + step.videos.length,
    0,
  );

  const totalConferences = course.steps.reduce(
    (total, step) => total + step.conferences.length,
    0,
  );

  const isFiltering = Boolean(search.trim()) || filter !== "all";

  const stepDirty =
    editor !== null && JSON.stringify(stepForm) !== stepBaseline;

  /* ---------- image helpers ---------- */

  const revokePendingImageUrls = (step: Step) => {
    step.images.forEach((image) => {
      if (image.file && image.url.startsWith("blob:")) {
        URL.revokeObjectURL(image.url);
      }
    });
  };

  /* ---------- step editor ---------- */

  const openCreateStep = () => {
    const empty = createEmptyStep();

    setStepForm(empty);
    setStepBaseline(JSON.stringify(empty));
    setEditor({ mode: "create" });
    setActionError(null);
  };

  const openEditStep = (step: Step) => {
    const copy: Step = {
      ...step,
      videos: step.videos.map((video) => ({ ...video })),
      researches: step.researches.map((item) => ({ ...item })),
      conferences: step.conferences.map((item) => ({ ...item })),
      images: step.images.map((image) => ({ ...image })),
    };

    setStepForm(copy);
    setStepBaseline(JSON.stringify(copy));
    setEditor({ mode: "edit", stepId: step.id });
    setActionError(null);
  };

  const closeEditor = (force = false) => {
    if (!force && stepDirty) {
      setConfirmDiscard(true);
      return;
    }

    revokePendingImageUrls(stepForm);

    setConfirmDiscard(false);
    setEditor(null);
    setActionError(null);
  };

  const updateStepField = <K extends keyof Step>(field: K, value: Step[K]) => {
    setStepForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const saveStep = async () => {
    if (!editor || !stepForm.title.trim() || savingStep) return;

    const cleaned: Step = {
      ...stepForm,
      title: stepForm.title.trim(),
      description: stepForm.description.trim(),
      project: stepForm.project.trim(),
      notes: stepForm.notes.trim(),
    };

    const pendingImages = cleaned.images.filter((image) => image.file);

    if (cleaned.images.length > 10) {
      setActionError("حداکثر ۱۰ تصویر برای هر قدم مجاز است.");
      return;
    }

    setSavingStep(true);
    setActionError(null);

    try {
      let nextSteps: Step[];

      if (editor.mode === "create") {
        nextSteps = [...course.steps, cleaned];
      } else {
        nextSteps = course.steps.map((step) =>
          step.id === editor.stepId ? cleaned : step,
        );
      }

      // Keep image files out of the course JSON payload.
      const stepsPayload = nextSteps.map((step) => ({
        ...step,
        images: step.images
          .filter((image) => !image.file)
          .map(({ file: _file, ...image }) => image),
      }));

      await updateCourse(course.id, {
        steps: stepsPayload,
      });

      // Upload newly selected images after the step has been saved.
      if (pendingImages.length > 0) {
        const stepIndex = nextSteps.findIndex((step) => step.id === cleaned.id);

        if (stepIndex < 0) {
          throw new Error("شماره قدم برای آپلود تصاویر پیدا نشد.");
        }

        await uploadStepImages({
          courseId: course.id,
          stepIndex,
          files: pendingImages.map((image) => image.file as File),
        });
      }

      const fresh = await getCourse(course.id);

      if (!fresh) {
        throw new Error(
          "قدم ذخیره شد، اما دریافت مجدد اطلاعات دوره ناموفق بود.",
        );
      }

      setCourse(fresh);
      setFilter("all");
      setSearch("");
      setHighlightId(cleaned.id);

      revokePendingImageUrls(cleaned);

      setToast(
        editor.mode === "create" ? "قدم جدید اضافه شد" : "تغییرات قدم ذخیره شد",
      );

      setEditor(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "ذخیره قدم ناموفق بود.",
      );
    } finally {
      setSavingStep(false);
    }
  };

  /* ---------- step actions ---------- */

  const togglePublish = async (id: string) => {
    if (busyId) return;

    const step = course.steps.find((item) => item.id === id);
    if (!step) return;

    setBusyId(id);
    setActionError(null);

    try {
      const nextSteps = course.steps.map((item) =>
        item.id === id ? { ...item, isPublished: !item.isPublished } : item,
      );

      await updateCourse(course.id, {
        steps: nextSteps,
      });

      setCourse({
        ...course,
        steps: nextSteps,
      });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "تغییر وضعیت انتشار ناموفق بود.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const deleteStepHandler = async (id: string) => {
    if (busyId) return;

    const step = course.steps.find((item) => item.id === id);
    if (!step) return;

    if (!step.serverId) {
      setCourse({
        ...course,
        steps: course.steps.filter((item) => item.id !== id),
      });

      if (openStepId === id) setOpenStepId(null);

      setToast("قدم حذف شد");
      return;
    }

    setBusyId(id);
    setActionError(null);

    try {
      await deleteStep(course.id, step.serverId);

      setCourse({
        ...course,
        steps: course.steps.filter((item) => item.id !== id),
      });

      if (openStepId === id) {
        setOpenStepId(null);
      }

      setToast("قدم حذف شد");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "حذف قدم ناموفق بود.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const moveStep = async (id: string, direction: -1 | 1) => {
    if (busyId) return;

    const index = course.steps.findIndex((step) => step.id === id);
    const target = index + direction;

    if (index < 0 || target < 0 || target >= course.steps.length) {
      return;
    }

    const steps = [...course.steps];
    [steps[index], steps[target]] = [steps[target], steps[index]];

    setBusyId(id);
    setActionError(null);

    try {
      await updateCourse(course.id, {
        steps,
      });

      setCourse({
        ...course,
        steps,
      });

      setHighlightId(id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "جابه‌جایی قدم ناموفق بود.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const duplicateStep = async (id: string) => {
    if (busyId) return;

    const source = course.steps.find((step) => step.id === id);
    if (!source) return;

    const copy: Step = {
      ...source,
      id: uid(),
      serverId: undefined,
      title: `${source.title} (کپی)`,
      isPublished: false,
      videos: source.videos.map((video) => ({
        ...video,
        id: uid(),
        serverId: undefined,
      })),
      researches: source.researches.map((item) => ({
        ...item,
        id: uid(),
        serverId: undefined,
      })),
      conferences: source.conferences.map((item) => ({
        ...item,
        id: uid(),
        serverId: undefined,
      })),
      // Do not duplicate server images or their temporary files.
      images: [],
    };

    const index = course.steps.findIndex((step) => step.id === id);
    const next = [...course.steps];

    next.splice(index + 1, 0, copy);

    setBusyId(id);
    setActionError(null);

    try {
      await updateCourse(course.id, {
        steps: next,
      });

      const fresh = await getCourse(course.id);

      if (fresh) setCourse(fresh);

      setHighlightId(copy.id);
      setToast("قدم کپی شد (به صورت پیش‌نویس)");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "کپی قدم ناموفق بود.",
      );
    } finally {
      setBusyId(null);
    }
  };

  /* ---------- course publish ---------- */

  const toggleCoursePublish = async () => {
    if (busyId) return;

    setBusyId("course");
    setActionError(null);

    try {
      await updateCourse(course.id, {
        isPublished: !course.isPublished,
      });

      setCourse({
        ...course,
        isPublished: !course.isPublished,
      });

      setToast(course.isPublished ? "دوره به پیش‌نویس برگشت" : "دوره منتشر شد");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "تغییر وضعیت دوره ناموفق بود.",
      );
    } finally {
      setBusyId(null);
    }
  };

  /* ---------- render ---------- */

  return (
    <main className="min-h-[100dvh]">
      <div className="mx-auto w-full max-w-5xl pb-16">
        {actionError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-3 py-2.5 text-xs leading-6 text-rose-300"
          >
            <FiAlertCircle size={14} className="mt-1 shrink-0" />

            <span className="min-w-0 flex-1 break-words">{actionError}</span>

            <button
              type="button"
              onClick={() => setActionError(null)}
              className="shrink-0 cursor-pointer rounded-lg px-2 py-0.5 text-[11px] text-rose-200 hover:bg-rose-400/10"
            >
              بستن
            </button>
          </div>
        )}

        {/* Header */}
        <header className="mb-7">
          <Link
            href="/admin/courses"
            className="mb-5 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-white"
          >
            <FiArrowRight size={17} />
            دوره‌ها
          </Link>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <button
                type="button"
                onClick={goToEditPage}
                aria-label="ویرایش تصویر و اطلاعات دوره"
                className="group relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-slate-500/25 bg-slate-800/60 text-sky-300"
              >
                {course.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={course.image}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <FiBookOpen size={27} />
                )}

                <span className="absolute inset-0 flex items-center justify-center bg-slate-950/70 text-white opacity-0 transition group-hover:opacity-100">
                  <FiImage size={18} />
                </span>
              </button>

              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] ${
                      course.isPublished
                        ? "bg-emerald-400/10 text-emerald-300"
                        : "bg-amber-400/10 text-amber-300"
                    }`}
                  >
                    {course.isPublished ? "منتشر شده" : "پیش‌نویس"}
                  </span>
                </div>

                <h1 className="break-words text-2xl font-bold tracking-tight text-white">
                  {course.title}
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
                  {course.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleCoursePublish}
                disabled={busyId === "course"}
                className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm transition disabled:opacity-50 ${
                  course.isPublished
                    ? "border border-slate-500/25 bg-slate-800/50 text-slate-300 hover:bg-slate-700/40 hover:text-white"
                    : "bg-emerald-500 text-white hover:bg-emerald-500/90"
                }`}
              >
                {busyId === "course" && (
                  <FiLoader size={14} className="animate-spin" />
                )}
                {course.isPublished ? "برگرداندن به پیش‌نویس" : "انتشار دوره"}
              </button>

              <button
                type="button"
                onClick={goToEditPage}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-500/25 bg-slate-800/50 px-4 text-sm text-slate-300 transition hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-white"
              >
                <FiSettings size={16} />
                ویرایش اطلاعات دوره
              </button>
            </div>
          </div>
        </header>

        {/* Stats */}
        <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={<FiList size={18} />}
            label="کل قدم‌ها"
            value={course.steps.length}
          />

          <StatCard
            icon={<FiCheck size={18} />}
            label="قدم‌های منتشر شده"
            value={publishedCount}
          />

          <StatCard
            icon={<FiVideo size={18} />}
            label="ویدئوها"
            value={totalVideos}
          />

          <StatCard
            icon={<FiUsers size={18} />}
            label="موارد کنفرانس"
            value={totalConferences}
          />
        </section>

        {/* Steps */}
        <section className="min-w-0 rounded-[28px] border border-slate-600/20 bg-slate-800/25 p-4 backdrop-blur-xl sm:p-7">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-sky-300">
                <FiList size={19} />
              </div>

              <div>
                <h2 className="font-semibold text-white">قدم‌های دوره</h2>

                <p className="mt-1 text-xs text-muted">
                  محتوای آموزشی این دوره را مدیریت کنید.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openCreateStep}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue px-4 text-sm font-medium text-white shadow-[0_8px_24px_rgba(23,105,255,0.18)] transition hover:bg-blue/90 active:scale-[0.98]"
            >
              <FiPlus size={17} />
              افزودن قدم
            </button>
          </div>

          {/* Search + filter */}
          <div className="mb-5 flex flex-col gap-2 lg:flex-row">
            <div className="relative flex-1">
              <FiSearch
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجو بین قدم‌ها..."
                className="h-11 w-full rounded-xl border border-slate-600/30 bg-slate-800/50 pl-3 pr-9 text-xs text-white outline-none transition placeholder:text-muted/60 focus:border-blue/50"
              />
            </div>

            <div className="flex gap-1 rounded-xl border border-slate-600/30 bg-slate-800/50 p-1">
              {(
                [
                  ["all", "همه", course.steps.length],
                  ["published", "منتشر شده", publishedCount],
                  ["draft", "پیش‌نویس", draftCount],
                ] as [StepFilter, string, number][]
              ).map(([key, label, count]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`flex h-9 flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 text-xs transition lg:flex-none ${
                    filter === key
                      ? "bg-slate-600/50 text-white"
                      : "text-muted hover:text-white"
                  }`}
                >
                  {label}
                  <span className="text-[10px] opacity-60">{count}</span>
                </button>
              ))}
            </div>
          </div>

          {isFiltering && course.steps.length > 1 && (
            <p className="mb-4 text-[11px] text-muted">
              جابه‌جایی قدم‌ها فقط وقتی جستجو و فیلتر خاموش است ممکن است.
            </p>
          )}

          {/* List */}
          <div className="space-y-3">
            {filteredSteps.length === 0 ? (
              course.steps.length === 0 ? (
                <button
                  type="button"
                  onClick={openCreateStep}
                  className="group w-full cursor-pointer rounded-2xl border border-dashed border-slate-500/30 bg-slate-800/30 px-5 py-12 text-center transition hover:border-blue-400/40 hover:bg-blue-500/[0.04]"
                >
                  <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-700/40 text-slate-400 transition group-hover:bg-blue-500/10 group-hover:text-sky-300">
                    <FiPlus size={23} />
                  </span>

                  <span className="block text-sm font-semibold text-white">
                    اولین قدم دوره را اضافه کنید
                  </span>

                  <span className="mx-auto mt-2 block max-w-sm text-xs leading-6 text-muted">
                    هر قدم می‌تواند ویدئو، تحقیق، کنفرانس، پروژه، تصاویر و نکات
                    جداگانه داشته باشد.
                  </span>
                </button>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-500/25 bg-slate-800/20 py-14 text-center">
                  <FiSearch size={25} className="mx-auto text-muted" />

                  <p className="mt-4 text-sm font-medium text-white">
                    قدم موردنظر پیدا نشد
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setFilter("all");
                    }}
                    className="mt-3 cursor-pointer text-xs text-sky-300 hover:text-white"
                  >
                    پاک کردن جستجو و فیلتر
                  </button>
                </div>
              )
            ) : (
              <>
                {filteredSteps.map((step) => {
                  const index = course.steps.findIndex(
                    (item) => item.id === step.id,
                  );

                  return (
                    <StepRow
                      key={step.id}
                      step={step}
                      number={index + 1}
                      isOpen={openStepId === step.id}
                      isHighlighted={highlightId === step.id}
                      isBusy={busyId === step.id}
                      canReorder={!isFiltering}
                      isFirst={index === 0}
                      isLast={index === course.steps.length - 1}
                      onToggle={() =>
                        setOpenStepId((current) =>
                          current === step.id ? null : step.id,
                        )
                      }
                      onEdit={() => openEditStep(step)}
                      onTogglePublish={() => togglePublish(step.id)}
                      onMove={(direction) => moveStep(step.id, direction)}
                      onDuplicate={() => duplicateStep(step.id)}
                      onDelete={() => deleteStepHandler(step.id)}
                      onDeleteLink={(linkId) =>
                        handleDeleteSub("link", step, linkId)
                      }
                      onDeleteResearch={(researchId) =>
                        handleDeleteSub("research", step, researchId)
                      }
                      onDeleteConference={(conferenceId) =>
                        handleDeleteSub("conference", step, conferenceId)
                      }
                      onDeleteImage={(imageId) =>
                        handleDeleteSub("image", step, imageId)
                      }
                    />
                  );
                })}

                <button
                  type="button"
                  onClick={openCreateStep}
                  className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-500/30 text-sm text-muted transition hover:border-blue-400/40 hover:bg-blue-500/[0.03] hover:text-white"
                >
                  <FiPlus size={17} />
                  افزودن قدم بعدی
                </button>
              </>
            )}
          </div>
        </section>
      </div>

      {/* Step modal */}
      <Drawer
        open={editor !== null}
        onClose={() => {
          if (!confirmDiscard) closeEditor();
        }}
        title={editor?.mode === "create" ? "افزودن قدم جدید" : "ویرایش قدم"}
        subtitle={
          editor?.mode === "create"
            ? `قدم ${course.steps.length + 1}`
            : `قدم ${
                course.steps.findIndex((step) => step.id === editor?.stepId) + 1
              }`
        }
        footer={
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-amber-300">
              {!stepForm.title.trim()
                ? "عنوان قدم الزامی است"
                : stepDirty
                  ? "تغییرات ذخیره نشده"
                  : ""}
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => closeEditor()}
                disabled={savingStep}
                className="h-10 cursor-pointer rounded-xl border border-slate-500/30 px-5 text-xs text-slate-300 transition hover:bg-slate-700/50 hover:text-white disabled:opacity-40"
              >
                انصراف
              </button>

              <button
                type="button"
                onClick={saveStep}
                disabled={!stepForm.title.trim() || savingStep}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-blue px-6 text-xs font-medium text-white transition hover:bg-blue/90 disabled:pointer-events-none disabled:opacity-40"
              >
                {savingStep && <FiLoader size={14} className="animate-spin" />}

                {savingStep
                  ? "در حال ذخیره..."
                  : editor?.mode === "create"
                    ? "ساخت قدم"
                    : "ذخیره تغییرات"}
              </button>
            </div>
          </div>
        }
      >
        <StepEditorForm
          step={stepForm}
          onChange={updateStepField}
          disabled={savingStep}
        />
      </Drawer>

      {/* Unsaved changes popup */}
      <ConfirmDialog
        open={confirmDiscard}
        title="تغییرات ذخیره نشده"
        description="اگر خارج شوید، تغییراتی که در این قدم داده‌اید از بین می‌رود."
        confirmLabel="خروج بدون ذخیره"
        cancelLabel="ادامه ویرایش"
        onConfirm={() => closeEditor(true)}
        onCancel={() => setConfirmDiscard(false)}
      />

      {/* Toast */}
      <div
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 transition-all duration-300 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        <div className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-emerald-400/20 bg-[#14251f] px-4 py-2.5 text-xs text-emerald-200 shadow-[0_10px_40px_rgba(0,0,0,0.3)]">
          <FiCheck size={14} />
          {toast}
        </div>
      </div>
    </main>
  );

  /* ---------- delete sub-items ---------- */

  async function handleDeleteSub(
    type: "link" | "research" | "conference" | "image",
    step: Step,
    subId: string,
  ) {
    if (busyId || !step.serverId) return;

    const item =
      type === "link"
        ? step.videos.find((video) => video.id === subId)
        : type === "research"
          ? step.researches.find((research) => research.id === subId)
          : type === "conference"
            ? step.conferences.find((conference) => conference.id === subId)
            : step.images.find((image) => image.id === subId);

    if (!item?.serverId) return;

    setBusyId(subId);
    setActionError(null);

    try {
      if (type === "link") {
        await deleteLink(step.serverId, item.serverId);
      } else if (type === "research") {
        await deleteResearch(step.serverId, item.serverId);
      } else if (type === "conference") {
        await deleteConference(step.serverId, item.serverId);
      } else {
        await deleteStepImage(step.serverId, item.serverId);
      }

      const fresh = await getCourse(params.courseId);

      if (fresh) setCourse(fresh);

      setToast("با موفقیت حذف شد");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "حذف ناموفق بود.");
    } finally {
      setBusyId(null);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Step row                                                            */
/* ------------------------------------------------------------------ */

function StepRow({
  step,
  number,
  isOpen,
  isHighlighted,
  isBusy,
  canReorder,
  isFirst,
  isLast,
  onToggle,
  onEdit,
  onTogglePublish,
  onMove,
  onDuplicate,
  onDelete,
  onDeleteLink,
  onDeleteResearch,
  onDeleteConference,
  onDeleteImage,
}: {
  step: Step;
  number: number;
  isOpen: boolean;
  isHighlighted: boolean;
  isBusy: boolean;
  canReorder: boolean;
  isFirst: boolean;
  isLast: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onTogglePublish: () => void;
  onMove: (direction: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onDeleteLink: (linkId: string) => void;
  onDeleteResearch: (researchId: string) => void;
  onDeleteConference: (conferenceId: string) => void;
  onDeleteImage: (imageId: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (isHighlighted) {
      ref.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [isHighlighted]);

  useEffect(() => {
    if (!confirmDelete) return;

    const timer = setTimeout(() => setConfirmDelete(false), 3000);
    return () => clearTimeout(timer);
  }, [confirmDelete]);

  const iconButton =
    "flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-700/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-30";

  const isEmpty =
    !step.videos.length &&
    !step.researches.length &&
    !step.conferences.length &&
    !step.project.trim() &&
    !step.notes.trim() &&
    !step.images.length;

  return (
    <div
      ref={ref}
      className={`scroll-mt-24 rounded-2xl border transition-all duration-500 ${
        isHighlighted
          ? "border-blue/60 bg-blue/[0.06] shadow-[0_0_0_4px_rgba(37,99,235,0.12)]"
          : isOpen
            ? "border-slate-500/30 bg-slate-800/50"
            : "border-slate-600/25 bg-slate-800/25 hover:border-slate-500/40"
      }`}
    >
      <div className="flex items-center gap-3 p-3 sm:p-4">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 text-right"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-sm font-bold text-sky-300">
            {String(number).padStart(2, "0")}
          </span>

          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">
              {step.title || "بدون عنوان"}
            </span>

            <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
              <span>{step.videos.length} ویدئو</span>
              <span>{step.researches.length} تحقیق</span>
              <span>{step.conferences.length} کنفرانس</span>
              {step.images.length > 0 && (
                <span className="text-pink-300">
                  {step.images.length} تصویر
                </span>
              )}

              {step.project.trim() && (
                <span className="text-emerald-300">پروژه</span>
              )}

              {step.notes.trim() && <span className="text-red-300">توجه</span>}

              {isEmpty && <span className="text-amber-300">بدون محتوا</span>}
            </span>
          </span>

          <FiChevronDown
            size={18}
            className={`shrink-0 text-muted transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={step.isPublished}
          onClick={onTogglePublish}
          disabled={isBusy}
          className="hidden shrink-0 cursor-pointer items-center gap-2 disabled:opacity-50 sm:flex"
        >
          <span
            className={`relative h-6 w-10 rounded-full transition-colors ${
              step.isPublished ? "bg-emerald-400" : "bg-slate-600"
            }`}
          >
            <span
              className={`absolute right-1 top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                step.isPublished ? "-translate-x-4" : "translate-x-0"
              }`}
            />
          </span>

          <span
            className={`w-14 text-right text-[11px] ${
              step.isPublished ? "text-emerald-300" : "text-amber-300"
            }`}
          >
            {step.isPublished ? "منتشر" : "پیش‌نویس"}
          </span>
        </button>

        <button
          type="button"
          onClick={onEdit}
          aria-label="ویرایش قدم"
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-slate-500/30 bg-slate-700/30 px-3 text-xs text-white transition hover:border-blue-400/40 hover:bg-blue-500/10"
        >
          <FiEdit3 size={14} />
          <span className="hidden sm:inline">ویرایش</span>
        </button>
      </div>

      {isOpen && (
        <div className="border-t border-slate-600/25 p-4 sm:p-5">
          {step.description && (
            <p className="mb-5 text-xs leading-6 text-slate-300">
              {step.description}
            </p>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            <DetailBlock
              icon={FiVideo}
              tone="bg-blue-500/10 text-sky-300"
              title="ویدئوها"
              count={step.videos.length}
            >
              {step.videos.map((video) => (
                <li
                  key={video.id}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="truncate text-xs text-white">
                    {video.title || "بدون عنوان"}
                  </span>

                  <div className="flex shrink-0 items-center gap-1">
                    {video.url && (
                      <a
                        href={video.url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg p-1 text-muted transition hover:bg-slate-700/50 hover:text-sky-300"
                        aria-label="باز کردن لینک"
                      >
                        <FiLink size={13} />
                      </a>
                    )}

                    {video.serverId && (
                      <button
                        type="button"
                        onClick={() => onDeleteLink(video.id)}
                        aria-label="حذف"
                        className="cursor-pointer rounded-lg p-1 text-rose-300 transition hover:bg-rose-400/10"
                      >
                        <FiTrash2 size={12} />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </DetailBlock>

            <DetailBlock
              icon={FiUsers}
              tone="bg-amber-400/10 text-amber-300"
              title="کنفرانس"
              count={step.conferences.length}
            >
              {step.conferences.map((item, index) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-2 text-xs text-white"
                >
                  <span className="flex min-w-0 gap-2">
                    <span className="w-5 shrink-0 text-muted">
                      {index + 1}.
                    </span>

                    <span className="min-w-0">{item.text}</span>
                  </span>

                  {item.serverId && (
                    <button
                      type="button"
                      onClick={() => onDeleteConference(item.id)}
                      aria-label="حذف"
                      className="shrink-0 cursor-pointer rounded-lg p-1 text-rose-300 transition hover:bg-rose-400/10"
                    >
                      <FiTrash2 size={12} />
                    </button>
                  )}
                </li>
              ))}
            </DetailBlock>

            <DetailBlock
              icon={FiSearch}
              tone="bg-purple-500/10 text-purple-300"
              title="تحقیق"
              count={step.researches.length}
            >
              {step.researches.map((item, index) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-2 text-xs text-white"
                >
                  <span className="flex min-w-0 gap-2">
                    <span className="w-5 shrink-0 text-muted">
                      {index + 1}.
                    </span>

                    <span className="min-w-0">{item.text}</span>
                  </span>

                  {item.serverId && (
                    <button
                      type="button"
                      onClick={() => onDeleteResearch(item.id)}
                      aria-label="حذف"
                      className="shrink-0 cursor-pointer rounded-lg p-1 text-rose-300 transition hover:bg-rose-400/10"
                    >
                      <FiTrash2 size={12} />
                    </button>
                  )}
                </li>
              ))}
            </DetailBlock>

            <DetailBlock
              icon={FiFileText}
              tone="bg-emerald-400/10 text-emerald-300"
              title="پروژه"
              count={step.project.trim() ? 1 : 0}
            >
              {step.project.trim() && (
                <li className="line-clamp-5 text-xs leading-6 text-white">
                  {step.project}
                </li>
              )}
            </DetailBlock>
          </div>

          {step.notes.trim() && (
            <div className="mt-4 rounded-xl border border-amber-400/15 bg-amber-400/[0.04] p-3.5">
              <p className="mb-1.5 flex items-center gap-2 text-[11px] font-medium text-amber-300">
                <FiAlertCircle size={13} />
                توجه و قوانین
              </p>

              <p className="whitespace-pre-line text-xs leading-6 text-amber-100/80">
                {step.notes}
              </p>
            </div>
          )}

          {step.images.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-[11px] font-medium text-muted">
                تصاویر قدم
              </p>

              <div className="flex flex-wrap gap-2">
                {step.images.map((image) => (
                  <div
                    key={image.id}
                    className="group relative size-16 overflow-hidden rounded-lg border border-slate-500/30"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.url}
                      alt=""
                      className="size-full object-cover"
                    />

                    {image.serverId && (
                      <button
                        type="button"
                        onClick={() => onDeleteImage(image.id)}
                        aria-label="حذف تصویر"
                        className="absolute inset-0 flex cursor-pointer items-center justify-center bg-slate-950/70 text-white opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-1 border-t border-slate-600/25 pt-4">
            <button
              type="button"
              onClick={() => onMove(-1)}
              disabled={!canReorder || isFirst || isBusy}
              className={`${iconButton} !w-auto cursor-pointer gap-1.5 px-3 text-xs`}
            >
              <FiArrowUp size={14} />
              بالا
            </button>

            <button
              type="button"
              onClick={() => onMove(1)}
              disabled={!canReorder || isLast || isBusy}
              className={`${iconButton} !w-auto cursor-pointer gap-1.5 px-3 text-xs`}
            >
              <FiArrowDown size={14} />
              پایین
            </button>

            <button
              type="button"
              onClick={onDuplicate}
              disabled={isBusy}
              className={`${iconButton} !w-auto cursor-pointer gap-1.5 px-3 text-xs`}
            >
              <FiCopy size={14} />
              کپی
            </button>

            <div className="mr-auto flex items-center gap-2 sm:hidden">
              <button
                type="button"
                onClick={onTogglePublish}
                disabled={isBusy}
                className={`h-9 cursor-pointer rounded-xl px-3 text-xs ${
                  step.isPublished
                    ? "bg-emerald-400/10 text-emerald-300"
                    : "bg-amber-400/10 text-amber-300"
                }`}
              >
                {step.isPublished ? "منتشر شده" : "پیش‌نویس"}
              </button>
            </div>

            <div className="mr-auto hidden sm:block" />

            {confirmDelete ? (
              <button
                type="button"
                onClick={onDelete}
                disabled={isBusy}
                className="h-9 cursor-pointer rounded-xl bg-red-500/15 px-3 text-xs font-medium text-red-300 transition hover:bg-red-500/25 disabled:opacity-50"
              >
                برای حذف دوباره بزنید
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                disabled={isBusy}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
              >
                <FiTrash2 size={14} />
                حذف
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Detail block                                                        */
/* ------------------------------------------------------------------ */

function DetailBlock({
  icon: Icon,
  tone,
  title,
  count,
  children,
}: {
  icon: IconType;
  tone: string;
  title: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-600/25 bg-slate-800/40 p-3.5">
      <div className="mb-3 flex items-center gap-2.5">
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-lg ${tone}`}
        >
          <Icon size={14} />
        </span>

        <span className="text-xs font-medium text-white">{title}</span>

        <span className="text-[10px] text-muted">{count}</span>
      </div>

      {count === 0 ? (
        <p className="text-[11px] text-muted">چیزی اضافه نشده.</p>
      ) : (
        <ul className="max-h-44 space-y-2 overflow-y-auto">{children}</ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Center modal                                                        */
/* ------------------------------------------------------------------ */

function Drawer({
  open,
  onClose,
  title,
  subtitle,
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-0 sm:p-4 md:p-6">
      <button
        type="button"
        aria-label="بستن پنجره"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-slate-950/75 backdrop-blur-sm"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="
          relative z-10 flex
          h-[100dvh] w-full
          flex-col overflow-hidden
          border border-slate-600/30
          bg-[#111b2d]
          shadow-2xl
          sm:h-auto sm:max-h-[92dvh]
          sm:max-w-2xl
          sm:rounded-2xl
          md:max-w-3xl
        "
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-600/30 bg-slate-800/40 px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-100 sm:text-lg">
              {title}
            </h2>

            {subtitle && (
              <p className="mt-1 text-xs leading-6 text-slate-400 sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-600/30 bg-slate-700/40 text-slate-300 transition hover:bg-slate-600/50 hover:text-white"
          >
            <FiX size={17} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 sm:py-6">
          {children}
        </div>

        {footer && (
          <footer className="shrink-0 border-t border-slate-600/30 bg-[#172338] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6 sm:py-4">
            {footer}
          </footer>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Confirm dialog                                                      */
/* ------------------------------------------------------------------ */

function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onCancelRef.current = onCancel;
  });

  useEffect(() => {
    if (!open) return;

    cancelRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancelRef.current();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="بستن"
        onClick={onCancel}
        className="absolute inset-0 cursor-default bg-slate-950/70 backdrop-blur-sm"
      />

      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 w-full max-w-sm rounded-2xl border border-slate-600/30 bg-[#111b2d] p-5 text-center shadow-2xl"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-300">
          <FiAlertCircle size={22} />
        </div>

        <h3 className="text-base font-bold text-white">{title}</h3>

        <p className="mt-2 text-xs leading-6 text-slate-400">{description}</p>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onConfirm}
            className="h-11 flex-1 cursor-pointer rounded-xl border border-red-400/20 bg-red-500/10 px-4 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
          >
            {confirmLabel}
          </button>

          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="h-11 flex-1 cursor-pointer rounded-xl bg-blue px-4 text-xs font-medium text-white transition hover:bg-blue/90"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step editor form                                                    */
/* ------------------------------------------------------------------ */

function StepEditorForm({
  step,
  onChange,
  disabled = false,
}: {
  step: Step;
  onChange: <K extends keyof Step>(field: K, value: Step[K]) => void;
  disabled?: boolean;
}) {
  const [tab, setTab] = useState<TabKey>("videos");
  const titleRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => titleRef.current?.focus(), 320);

    return () => clearTimeout(timer);
  }, []);

  const activeTab = TABS.find((item) => item.key === tab)!;

  const getCount = (key: TabKey) => {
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

  const addImages = (files: FileList | null) => {
    if (!files?.length) return;

    const remaining = 10 - step.images.length;

    if (remaining <= 0) return;

    const selectedFiles = Array.from(files)
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, remaining);

    const newImages = selectedFiles.map((file) => ({
      id: uid(),
      url: URL.createObjectURL(file),
      file,
    }));

    onChange("images", [...step.images, ...newImages]);

    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  const removeImage = (imageId: string) => {
    const image = step.images.find((item) => item.id === imageId);

    if (image?.file && image.url.startsWith("blob:")) {
      URL.revokeObjectURL(image.url);
    }

    onChange(
      "images",
      step.images.filter((item) => item.id !== imageId),
    );
  };

  return (
    <div className="min-w-0 w-full max-w-full space-y-5 overflow-hidden">
      {/* Basic information */}
      <div className="space-y-4">
        <Field label="عنوان قدم">
          <input
            ref={titleRef}
            value={step.title}
            onChange={(event) => onChange("title", event.target.value)}
            placeholder="مثلاً: معرفی برنامه‌نویسی و محیط"
            disabled={disabled}
            className={inputClass}
          />
        </Field>

        <Field label="توضیح قدم">
          <input
            value={step.description}
            onChange={(event) => onChange("description", event.target.value)}
            placeholder="توضیح کوتاه درباره این قدم..."
            disabled={disabled}
            className={inputClass}
          />
        </Field>
      </div>

      {/* Content tabs */}
      <section className="min-w-0 w-full">
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-white">محتوای قدم</h3>
          <p className="mt-1 text-[11px] leading-5 text-slate-400">
            نوع محتوایی را که می‌خواهید به این قدم اضافه کنید انتخاب کنید.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="نوع محتوای قدم"
          className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-3"
        >
          {TABS.map((item) => {
            const count = getCount(item.key);
            const selected = tab === item.key;
            const Icon = item.icon;

            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setTab(item.key)}
                className={`flex min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-3 text-xs transition ${
                  selected
                    ? "border-blue-400/40 bg-blue-500/10 text-white shadow-sm"
                    : "border-slate-600/30 bg-slate-800/40 text-slate-400 hover:border-slate-500/50 hover:bg-slate-700/40 hover:text-white"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon
                    size={15}
                    className={`shrink-0 ${selected ? "text-sky-300" : ""}`}
                  />

                  <span className="truncate">{item.label}</span>
                </span>

                {count > 0 && (
                  <span
                    className={`flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[10px] ${item.tone}`}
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

        {/* Active content */}
        <div
          role="tabpanel"
          className="mt-4 min-w-0 w-full overflow-hidden rounded-2xl border border-slate-600/25 bg-slate-800/20 p-3 sm:p-4"
        >
          <div className="mb-4 flex min-w-0 items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white">
                {activeTab.label}
              </p>

              <p className="mt-1 break-words text-[11px] leading-6 text-slate-400">
                {activeTab.hint}
              </p>
            </div>

            <span
              className={`shrink-0 rounded-lg px-2 py-1 text-[10px] ${activeTab.tone}`}
            >
              {getCount(tab)} مورد
            </span>
          </div>

          {tab === "videos" && (
            <VideoListEditor
              videos={step.videos}
              onChange={(value) => onChange("videos", value)}
            />
          )}

          {tab === "research" && (
            <TextListEditor
              items={step.researches}
              onChange={(value) => onChange("researches", value)}
              placeholder="موضوع تحقیق را بنویسید..."
              addLabel="افزودن تحقیق"
            />
          )}

          {tab === "conference" && (
            <TextListEditor
              items={step.conferences}
              onChange={(value) => onChange("conferences", value)}
              placeholder="مثلاً: تگ input با type=date"
              addLabel="افزودن مورد کنفرانس"
            />
          )}

          {tab === "project" && (
            <textarea
              value={step.project}
              onChange={(event) => onChange("project", event.target.value)}
              rows={8}
              disabled={disabled}
              placeholder="توضیحات کامل پروژه را بنویسید..."
              className="block min-h-40 w-full min-w-0 max-w-full resize-y rounded-xl border border-slate-500/25 bg-slate-800/60 p-3 text-xs leading-7 text-white outline-none placeholder:text-slate-400/60 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/10"
            />
          )}

          {tab === "notes" && (
            <textarea
              value={step.notes}
              onChange={(event) => onChange("notes", event.target.value)}
              rows={8}
              disabled={disabled}
              placeholder={
                "مثلاً:\nتا زمانی که پروژه انجام نشود، وارد قدم بعدی نمی‌شوید.\nقبل از کنفرانس حتماً نوت‌برداری کنید."
              }
              className="block min-h-40 w-full min-w-0 max-w-full resize-y rounded-xl border border-slate-500/25 bg-slate-800/60 p-3 text-xs leading-7 text-white outline-none placeholder:text-slate-400/60 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/10"
            />
          )}

          {tab === "images" && (
            <div className="space-y-4">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                disabled={disabled || step.images.length >= 10}
                onChange={(event) => addImages(event.target.files)}
                className="hidden"
              />

              <div className="rounded-xl border border-dashed border-slate-500/30 bg-slate-800/30 p-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-pink-400/10 text-pink-300">
                  <FiImage size={23} />
                </div>

                <p className="mt-3 text-xs font-medium text-white">
                  تصاویر مرتبط با این قدم
                </p>

                <p className="mt-1 text-[11px] leading-6 text-slate-400">
                  حداکثر ۱۰ تصویر می‌توانید برای هر قدم انتخاب کنید.
                </p>

                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  disabled={disabled || step.images.length >= 10}
                  className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue px-4 text-xs font-medium text-white transition hover:bg-blue/90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiPlus size={15} />
                  انتخاب تصاویر
                </button>

                <p className="mt-2 text-[10px] text-slate-500">
                  {step.images.length} از ۱۰ تصویر انتخاب شده
                </p>
              </div>

              {step.images.length > 0 && (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {step.images.map((image) => (
                    <div
                      key={image.id}
                      className="group relative aspect-square min-w-0 overflow-hidden rounded-xl border border-slate-500/25 bg-slate-800"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={image.url}
                        alt="پیش‌نمایش تصویر قدم"
                        className="h-full w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeImage(image.id)}
                        disabled={disabled}
                        aria-label="حذف تصویر"
                        className="absolute inset-0 flex cursor-pointer items-center justify-center bg-slate-950/70 text-white opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100 disabled:cursor-not-allowed"
                      >
                        <FiTrash2 size={18} />
                      </button>

                      {image.file && (
                        <span className="absolute bottom-1 right-1 rounded-md bg-blue-500/90 px-1.5 py-1 text-[9px] text-white">
                          جدید
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Publish status */}
      <button
        type="button"
        role="switch"
        aria-checked={step.isPublished}
        onClick={() => onChange("isPublished", !step.isPublished)}
        disabled={disabled}
        className={`flex w-full min-w-0 cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3 text-right transition sm:p-4 disabled:cursor-not-allowed disabled:opacity-50 ${
          step.isPublished
            ? "border-emerald-400/20 bg-emerald-400/[0.05]"
            : "border-slate-500/25 bg-slate-800/40"
        }`}
      >
        <div className="min-w-0">
          <p className="text-xs font-medium text-white">انتشار قدم</p>

          <p className="mt-1 break-words text-[11px] leading-5 text-slate-400">
            {step.isPublished
              ? "این قدم برای دانشجویان قابل نمایش است."
              : "این قدم فعلاً پیش‌نویس است و دانشجو آن را نمی‌بیند."}
          </p>
        </div>

        <span
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            step.isPublished ? "bg-emerald-400" : "bg-slate-600"
          }`}
        >
          <span
            className={`absolute right-1 top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${
              step.isPublished ? "-translate-x-5" : "translate-x-0"
            }`}
          />
        </span>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Text list editor                                                    */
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
    <div className="min-w-0 w-full space-y-3">
      {items.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-500/30 bg-slate-800/30 px-3 py-7 text-center">
          <FiFileText size={22} className="mx-auto text-slate-500" />

          <p className="mt-3 text-xs text-slate-300">
            هنوز موردی اضافه نشده است.
          </p>

          <p className="mt-1 text-[11px] text-slate-500">
            برای شروع، دکمه افزودن را بزنید.
          </p>
        </div>
      )}

      {items.map((item, index) => (
        <div
          key={item.id}
          className="flex min-w-0 w-full items-center gap-2 rounded-xl border border-slate-600/25 bg-slate-800/40 p-2"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-700/50 text-xs text-slate-400">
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
            className="h-10 min-w-0 w-full flex-1 rounded-lg border border-transparent bg-slate-900/50 px-3 text-xs text-white outline-none transition placeholder:text-slate-500 focus:border-blue-400/40 focus:bg-slate-900/80"
          />

          <button
            type="button"
            aria-label="حذف مورد"
            onClick={() =>
              onChange(items.filter((current) => current.id !== item.id))
            }
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 active:scale-95"
          >
            <FiTrash2 size={15} />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...items, { id: uid(), text: "" }])}
        className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-500/30 bg-slate-800/30 px-3 text-xs font-medium text-sky-300 transition hover:border-blue-400/40 hover:bg-blue-500/[0.05] hover:text-white active:scale-[0.99]"
      >
        <FiPlus size={15} />
        {addLabel}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Video list editor                                                   */
/* ------------------------------------------------------------------ */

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
    <div className="min-w-0 w-full space-y-3">
      {videos.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-500/30 bg-slate-800/30 px-3 py-7 text-center">
          <FiVideo size={23} className="mx-auto text-slate-500" />

          <p className="mt-3 text-xs text-slate-300">
            هنوز ویدئویی اضافه نشده است.
          </p>

          <p className="mt-1 text-[11px] text-slate-500">
            عنوان و لینک ویدئو را می‌توانید بعداً وارد کنید.
          </p>
        </div>
      )}

      {videos.map((video, index) => (
        <div
          key={video.id}
          className="min-w-0 w-full rounded-xl border border-slate-600/25 bg-slate-800/40 p-3 sm:p-4"
        >
          <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-sky-300">
                <FiVideo size={14} />
              </span>

              <span className="truncate text-xs font-medium text-white">
                ویدئوی {index + 1}
              </span>
            </div>

            <button
              type="button"
              aria-label="حذف ویدئو"
              onClick={() =>
                onChange(videos.filter((item) => item.id !== video.id))
              }
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 active:scale-95"
            >
              <FiTrash2 size={15} />
            </button>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3">
            <div className="min-w-0">
              <label className="mb-1.5 block text-[11px] text-slate-400">
                عنوان ویدئو
              </label>

              <input
                value={video.title}
                onChange={(event) =>
                  update(video.id, "title", event.target.value)
                }
                placeholder="عنوان ویدئو را وارد کنید..."
                className={smallInputClass}
              />
            </div>

            <div className="min-w-0">
              <label className="mb-1.5 block text-[11px] text-slate-400">
                لینک ویدئو
              </label>

              <div className="relative min-w-0">
                <FiLink
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  dir="ltr"
                  value={video.url}
                  onChange={(event) =>
                    update(video.id, "url", event.target.value)
                  }
                  placeholder="https://www.aparat.com/..."
                  className={`${smallInputClass} min-w-0 pl-3 pr-9`}
                />
              </div>
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...videos, { id: uid(), title: "", url: "" }])}
        className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-500/30 bg-slate-800/30 px-3 text-xs font-medium text-sky-300 transition hover:border-blue-400/40 hover:bg-blue-500/[0.05] hover:text-white active:scale-[0.99]"
      >
        <FiPlus size={15} />
        افزودن ویدئو
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared components                                                   */
/* ------------------------------------------------------------------ */

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2.5 block text-sm font-medium text-slate-100">
        {label}
      </span>

      {children}
    </label>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-slate-600/25 bg-slate-800/25 p-4 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-sky-300">
          {icon}
        </div>

        <div>
          <p className="text-[11px] text-muted">{label}</p>
          <p className="mt-1 text-lg font-bold text-white">{value}</p>
        </div>
      </div>
    </div>
  );
}
