"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Layers3,
  Loader2,
  Pencil,
  Trash2,
  Undo2,
  X,
} from "lucide-react";

import { deletePath, getPath } from "../_services/paths.service";
import PathCoursesSection, {
  type PathCoursesSectionHandle,
} from "../_components/PathCoursesSection";
import type { Path } from "../_types/path.types";

export default function PathDetailsPage() {
  const params = useParams<{ pathId: string }>();
  const router = useRouter();

  const [path, setPath] = useState<Path | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const coursesRef = useRef<PathCoursesSectionHandle>(null);
  const [coursesHaveChanges, setCoursesHaveChanges] = useState(false);
  const [savingCourses, setSavingCourses] = useState(false);

  useEffect(() => {
    async function loadPath() {
      try {
        const result = await getPath(params.pathId);
        setPath(result);
        if (!result) setError("مسیر موردنظر پیدا نشد.");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "دریافت مسیر ناموفق بود.",
        );
      } finally {
        setLoading(false);
      }
    }
    void loadPath();
  }, [params.pathId]);

  const handleDelete = async () => {
    if (!path) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deletePath(path.id);
      setConfirmDeleteOpen(false);
      router.push("/admin/paths");
      router.refresh();
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "حذف مسیر ناموفق بود.",
      );
      setDeleting(false);
    }
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setConfirmDeleteOpen(false);
    setDeleteError(null);
  };

  const handleSaveCourses = async () => {
    setSavingCourses(true);
    try {
      await coursesRef.current?.save();
      setCoursesHaveChanges(false);
      router.refresh();
    } catch {
      // خطا توسط PathCoursesSection نمایش داده می‌شه
    } finally {
      setSavingCourses(false);
    }
  };

  const handleRevertCourses = () => {
    coursesRef.current?.revert();
    setCoursesHaveChanges(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center gap-3 text-white/50">
        <Loader2 className="animate-spin" />
        در حال دریافت اطلاعات مسیر...
      </div>
    );
  }

  if (!path) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
        <Layers3 size={32} className="text-white/30" />
        <p className="text-sm text-red-300">{error ?? "مسیر پیدا نشد."}</p>
        <Link href="/admin/paths" className="text-sm text-sky-400">
          بازگشت به مسیرها
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-[100dvh] bg-background text-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 pb-28 sm:px-6 sm:py-8 lg:px-10">
        <Link
          href="/admin/paths"
          className="mb-6 inline-flex items-center gap-2 text-xs text-muted transition hover:text-white"
        >
          <ArrowRight size={15} />
          بازگشت به مسیرها
        </Link>

        <header className="mb-7 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold">{path.title}</h1>
              <span
                className={
                  path.isPublished
                    ? "rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300"
                    : "rounded-full bg-amber-400/10 px-3 py-1 text-xs text-amber-300"
                }
              >
                {path.isPublished ? "منتشر شده" : "پیش‌نویس"}
              </span>
            </div>
            <p className="mt-2 text-sm text-white/40" dir="ltr">
              {path.key}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href={`/admin/paths/${path.id}/edit`}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm transition hover:bg-blue-500"
            >
              <Pencil size={15} />
              ویرایش مسیر
            </Link>
            <button
              type="button"
              onClick={() => {
                setDeleteError(null);
                setConfirmDeleteOpen(true);
              }}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-red-400/20 px-4 text-sm text-red-300 transition hover:bg-red-400/10"
            >
              <Trash2 size={15} />
              حذف مسیر
            </button>
          </div>
        </header>

        {error && (
          <p className="mb-5 rounded-xl border border-red-400/15 bg-red-400/[0.04] p-4 text-sm text-red-300">
            {error}
          </p>
        )}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025]">
              {path.image ? (
                <img
                  src={path.image}
                  alt={path.title}
                  className="max-h-[420px] w-full object-cover"
                />
              ) : (
                <div className="flex min-h-56 items-center justify-center bg-white/[0.02]">
                  <Layers3 size={35} className="text-white/20" />
                </div>
              )}
            </section>

            <PathCoursesSection
              ref={coursesRef}
              pathId={path.id}
              onChangesChange={setCoursesHaveChanges}
            />

            <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <BookOpen size={20} className="text-sky-400" />
                <h2 className="text-sm font-semibold">درباره مسیر</h2>
              </div>
              <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-8 text-white/55">
                {path.description}
              </p>
            </section>
          </div>

          <aside className="space-y-5">
            <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
              <h2 className="text-sm font-semibold">اطلاعات مسیر</h2>
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="flex items-center gap-2 text-muted">
                    <CheckCircle2 size={15} />
                    وضعیت
                  </span>
                  <span className="text-white/70">
                    {path.isPublished ? "منتشر شده" : "پیش‌نویس"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="flex items-center gap-2 text-muted">
                    <BookOpen size={15} />
                    دوره‌ها
                  </span>
                  <span>{path.coursesCount}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="flex items-center gap-2 text-muted">
                    <CalendarDays size={15} />
                    تاریخ ایجاد
                  </span>
                  <span>
                    {new Date(path.createdAt).toLocaleDateString("fa-IR")}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="flex items-center gap-2 text-muted">
                    <Clock3 size={15} />
                    آخرین بروزرسانی
                  </span>
                  <span>
                    {new Date(path.updatedAt).toLocaleDateString("fa-IR")}
                  </span>
                </div>
              </div>
            </section>
          </aside>
        </div>

        {coursesHaveChanges && (
          <div className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-0 right-0 z-40 mx-auto w-full px-4 sm:left-6 sm:right-auto sm:max-w-6xl sm:px-0 lg:left-8">
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-navy/95 p-2.5 shadow-[0_10px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
              <div className="flex min-w-0 flex-1 items-center gap-2 pr-2">
                <span className="size-2 shrink-0 rounded-full bg-amber-400" />
                <span className="truncate text-xs text-white/80 sm:text-sm">
                  تغییرات ذخیره نشده
                </span>
              </div>
              <button
                type="button"
                onClick={handleRevertCourses}
                disabled={savingCourses}
                aria-label="بازگردانی تغییرات"
                title="بازگردانی"
                className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white/60 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
              >
                <Undo2 size={18} />
              </button>
              <button
                type="button"
                onClick={handleSaveCourses}
                disabled={savingCourses}
                className="flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue px-6 text-sm font-semibold text-white transition hover:bg-blue/85 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingCourses && (
                  <Loader2 size={17} className="animate-spin" />
                )}
                {savingCourses ? "در حال ذخیره..." : "ذخیره تغییرات"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      {confirmDeleteOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/65 backdrop-blur-sm sm:items-center"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeDeleteModal();
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-path-title"
            className="w-full max-w-md rounded-t-2xl border border-border bg-navy p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] animate-in slide-in-from-bottom-4 duration-200 sm:rounded-2xl sm:pb-5"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/15 sm:hidden" />

            <h3
              id="delete-path-title"
              className="mt-4 text-base font-semibold text-white"
            >
              حذف مسیر
            </h3>

            <p className="mt-2 text-sm leading-7 text-white/60">
              آیا از حذف مسیر{" "}
              <span className="font-semibold text-white">«{path.title}»</span>{" "}
              مطمئن هستی؟
              <br />
              این عملیات قابل بازگشت نیست و تمام اتصال دوره‌ها به این مسیر هم
              حذف می‌شود.
            </p>

            {deleteError && (
              <p
                role="alert"
                className="mt-3 flex items-start gap-1.5 rounded-lg border border-rose-400/20 bg-rose-400/[0.07] px-3 py-2 text-xs leading-6 text-rose-300"
              >
                <AlertCircle size={13} className="mt-1.5 shrink-0" />
                <span className="min-w-0 flex-1 break-words">
                  {deleteError}
                </span>
              </p>
            )}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting}
                className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 px-4 text-sm text-white/80 transition hover:bg-white/5 disabled:opacity-50 sm:h-10"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 text-sm font-semibold text-white transition hover:bg-rose-500/85 disabled:opacity-60 sm:h-10"
              >
                {deleting && (
                  <Loader2
                    size={14}
                    className="animate-spin motion-reduce:animate-none"
                  />
                )}
                {deleting ? "در حال حذف..." : "بله، حذف شود"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
