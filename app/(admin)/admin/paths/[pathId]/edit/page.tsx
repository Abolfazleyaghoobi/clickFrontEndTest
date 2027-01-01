"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2, Undo2 } from "lucide-react";

import PathForm, { type PathFormHandle } from "../../_components/PathForm";
import PathCoursesSection, {
  type PathCoursesSectionHandle,
} from "../../_components/PathCoursesSection";
import { getPath } from "../../_services/paths.service";
import type { Path } from "../../_types/path.types";

export default function EditPathPage() {
  const params = useParams<{ pathId: string }>();
  const router = useRouter();
  const [path, setPath] = useState<Path | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const formRef = useRef<PathFormHandle>(null);
  const coursesRef = useRef<PathCoursesSectionHandle>(null);

  const [formHasChanges, setFormHasChanges] = useState(false);
  const [coursesHaveChanges, setCoursesHaveChanges] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadPath() {
      try {
        const result = await getPath(params.pathId);
        setPath(result);
        if (!result) setError("مسیر موردنظر پیدا نشد.");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "دریافت اطلاعات مسیر ناموفق بود.",
        );
      } finally {
        setLoading(false);
      }
    }
    void loadPath();
  }, [params.pathId]);

  const hasAnyChanges = formHasChanges || coursesHaveChanges;

  const handleSave = async () => {
    setSaving(true);
    try {
      if (formHasChanges) await formRef.current?.save();
      if (coursesHaveChanges) await coursesRef.current?.save();

      setFormHasChanges(false);
      setCoursesHaveChanges(false);

      router.refresh();
    } catch {
      // خطاها توسط هر بخش نمایش داده می‌شن
    } finally {
      setSaving(false);
    }
  };

  const handleRevert = () => {
    if (formHasChanges) formRef.current?.revert();
    if (coursesHaveChanges) coursesRef.current?.revert();
    setFormHasChanges(false);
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

  if (error || !path) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-sm text-red-300">
        <p>{error ?? "مسیر پیدا نشد."}</p>
        <Link href="/admin/paths" className="text-sm text-sky-400">
          بازگشت به مسیرها
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">
      {/* دکمه بازگشت + عنوان */}
      <header className="flex items-center gap-3">
        <Link
          href="/admin/paths"
          aria-label="بازگشت به مسیرها"
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-navy text-white/80 transition hover:border-blue hover:text-white"
        >
          <ArrowRight size={18} />
        </Link>

        <h1 className="text-lg font-bold text-white sm:text-xl">ویرایش مسیر</h1>
      </header>

      <PathForm
        ref={formRef}
        initialPath={path}
        onChangesChange={setFormHasChanges}
      />
      <PathCoursesSection
        ref={coursesRef}
        pathId={path.id}
        onChangesChange={setCoursesHaveChanges}
      />

      {hasAnyChanges && (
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
              onClick={handleRevert}
              disabled={saving}
              aria-label="بازگردانی تغییرات"
              title="بازگردانی"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white/60 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
            >
              <Undo2 size={18} />
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue px-6 text-sm font-semibold text-white transition hover:bg-blue/85 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 size={17} className="animate-spin" />}
              {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
