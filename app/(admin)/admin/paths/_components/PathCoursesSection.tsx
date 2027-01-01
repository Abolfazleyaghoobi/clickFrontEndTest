"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import type { Course } from "../_types/path.types";
import {
  addCourseToPath,
  getAllCourses,
  getPathCourses,
  removeCourseFromPath,
} from "../_services/courses.service";

export type PathCoursesSectionHandle = {
  hasChanges: boolean;
  save: () => Promise<void>;
  revert: () => void;
};

type Props = {
  pathId: string;
  onChangesChange?: (hasChanges: boolean) => void;
};

type DraftItem = {
  tempId: string;
  serverId: string | null;
  course: Course;
  numberSort: number;
};

type SavedSnapshot = {
  order: string[];
  byServerId: Map<string, DraftItem>;
};

let tempCounter = 0;
function makeTempId() {
  tempCounter += 1;
  return `temp-${Date.now()}-${tempCounter}`;
}

const emptySaved: SavedSnapshot = { order: [], byServerId: new Map() };

const PathCoursesSection = forwardRef<PathCoursesSectionHandle, Props>(
  function PathCoursesSection({ pathId, onChangesChange }, ref) {
    const [items, setItems] = useState<DraftItem[]>([]);
    const [saved, setSaved] = useState<SavedSnapshot>(emptySaved);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [addOpen, setAddOpen] = useState(false);
    const [removeTarget, setRemoveTarget] = useState<DraftItem | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    // Fetch
    useEffect(() => {
      let ignore = false;
      (async () => {
        try {
          const data = await getPathCourses(pathId);
          if (ignore) return;
          const draft: DraftItem[] = data.map((d) => ({
            tempId: `srv-${d.id}`,
            serverId: d.id,
            course: d.course,
            numberSort: d.numberSort,
          }));
          setItems(draft);
          setSaved({
            order: draft.map((d) => d.serverId!),
            byServerId: new Map(draft.map((d) => [d.serverId!, { ...d }])),
          });
          setError(null);
        } catch (err) {
          if (!ignore) {
            setError(
              err instanceof Error
                ? err.message
                : "دریافت دوره‌های مسیر ناموفق بود.",
            );
          }
        } finally {
          if (!ignore) setLoading(false);
        }
      })();
      return () => {
        ignore = true;
      };
    }, [pathId, refreshKey]);

    const load = useCallback(() => {
      setError(null);
      setRefreshKey((k) => k + 1);
    }, []);

    /* ---------------- draft operations ---------------- */

    const handleAddDraft = (course: Course) => {
      setItems((prev) => {
        const nextSort =
          prev.length === 0
            ? 1
            : Math.max(...prev.map((i) => i.numberSort)) + 1;
        return [
          ...prev,
          {
            tempId: makeTempId(),
            serverId: null,
            course,
            numberSort: nextSort,
          },
        ];
      });
      setAddOpen(false);
    };

    const handleRemoveDraft = (item: DraftItem) => {
      setItems((prev) => prev.filter((i) => i.tempId !== item.tempId));
      setRemoveTarget(null);
    };

    const handleSwapDraft = (index: number, direction: "up" | "down") => {
      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= items.length) return;
      setItems((prev) => {
        const next = [...prev];
        const tmp = next[index]!;
        next[index] = next[target]!;
        next[target] = tmp;
        return next.map((x, i) => ({ ...x, numberSort: i + 1 }));
      });
    };

    /* ---------------- diff detection ---------------- */

    const hasAnyChanges = useMemo(() => {
      if (items.some((i) => i.serverId === null)) return true;
      if (items.length !== saved.order.length) return true;
      const currentOrder = items
        .filter((i) => i.serverId !== null)
        .map((i) => i.serverId!);
      return (
        currentOrder.length !== saved.order.length ||
        currentOrder.some((id, idx) => id !== saved.order[idx])
      );
    }, [items, saved]);

    useEffect(() => {
      onChangesChange?.(hasAnyChanges);
    }, [hasAnyChanges, onChangesChange]);

    /* ---------------- save & revert ---------------- */

    const handleSave = useCallback(async () => {
      setError(null);
      try {
        const currentServerIds = new Set(
          items.filter((i) => i.serverId !== null).map((i) => i.serverId!),
        );
        const removedIds = saved.order.filter(
          (id) => !currentServerIds.has(id),
        );
        for (const serverId of removedIds) {
          await removeCourseFromPath(serverId);
        }
        const newItems = items.filter((i) => i.serverId === null);
        for (const item of newItems) {
          const position = items.findIndex((x) => x.tempId === item.tempId);
          await addCourseToPath({
            pathId,
            courseId: item.course.id,
            numberSort: position + 1,
          });
        }
        // snapshot رو آپدیت کن تا hasChanges فوراً false بشه
        setSaved({
          order: items
            .filter((i) => i.serverId !== null)
            .map((i) => i.serverId!),
          byServerId: new Map(
            items
              .filter((i) => i.serverId !== null)
              .map((i) => [i.serverId!, { ...i }]),
          ),
        });
        // آیتم‌های جدید (serverId=null) رو هم به‌عنوان ذخیره‌شده علامت بزن
        setItems((prev) =>
          prev.map((i) =>
            i.serverId === null
              ? { ...i, serverId: `temp-saved-${i.tempId}` }
              : i,
          ),
        );
        setRefreshKey((k) => k + 1);
      } catch (err) {
        setError(err instanceof Error ? err.message : "ذخیره ناموفق بود.");
        throw err;
      }
    }, [items, saved, pathId]);

    const handleRevert = useCallback(() => {
      const restored: DraftItem[] = saved.order
        .map((id) => saved.byServerId.get(id))
        .filter((x): x is DraftItem => Boolean(x))
        .map((x, idx) => ({ ...x, numberSort: idx + 1 }));
      setItems(restored);
      setError(null);
    }, [saved]);

    useImperativeHandle(
      ref,
      () => ({
        hasChanges: hasAnyChanges,
        save: handleSave,
        revert: handleRevert,
      }),
      [hasAnyChanges, handleSave, handleRevert],
    );

    const existingIds = useMemo(
      () => new Set(items.map((i) => i.course.id)),
      [items],
    );

    return (
      <section
        aria-busy={loading}
        className="w-full min-w-0 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:p-5 lg:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <BookOpen size={20} className="shrink-0 text-sky-400" />
            <h2 className="truncate text-sm font-semibold text-white sm:text-base">
              دوره‌های مسیر
            </h2>
            <span className="shrink-0 rounded-lg border border-white/10 px-2 py-0.5 text-[11px] text-white/60">
              {items.length.toLocaleString("fa-IR")}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue px-4 text-xs font-semibold text-white transition hover:bg-blue/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 active:scale-[0.98] max-[380px]:w-full sm:h-9 sm:px-3"
          >
            <Plus size={14} />
            افزودن دوره
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-start gap-2 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-3 py-2.5 text-xs leading-6 text-rose-300"
          >
            <AlertCircle size={14} className="mt-1 shrink-0" />
            <span className="min-w-0 flex-1 break-words">{error}</span>
            <button
              type="button"
              onClick={load}
              className="shrink-0 cursor-pointer rounded-lg px-2.5 py-1 text-[11px] text-rose-200 underline-offset-2 transition hover:bg-rose-400/10 hover:underline"
            >
              تلاش مجدد
            </button>
          </div>
        )}

        {loading ? (
          <ListSkeleton />
        ) : items.length === 0 ? (
          <div className="mt-5 flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-white/10 px-4 py-8 text-center">
            <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-white/5">
              <BookOpen size={20} className="text-white/40" />
            </div>
            <p className="text-sm text-white/70">
              هنوز دوره‌ای به این مسیر اضافه نشده.
            </p>
            <p className="mt-1 text-xs leading-6 text-muted">
              با دکمه «افزودن دوره» شروع کن.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-2 sm:mt-5">
            {items.map((item, index) => (
              <li
                key={item.tempId}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-white/[0.07] bg-background/40 p-2.5 sm:flex-nowrap sm:p-3"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue/15 text-xs font-bold text-sky">
                  {item.numberSort.toLocaleString("fa-IR")}
                </span>

                <CourseThumb
                  src={item.course.image}
                  alt={item.course.title}
                  className="size-10 sm:size-11"
                />

                <div className="min-w-0 flex-1 basis-[calc(100%-6.5rem)] sm:basis-auto">
                  <p className="line-clamp-2 text-sm font-medium leading-6 text-white sm:truncate">
                    {item.course.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-white/40 sm:truncate">
                    {item.course.description}
                  </p>
                  {item.serverId === null && (
                    <p className="mt-1 inline-flex items-center gap-1 rounded-md bg-amber-400/10 px-1.5 py-0.5 text-[10px] text-amber-300">
                      جدید (ذخیره نشده)
                    </p>
                  )}
                </div>

                <div className="flex w-full shrink-0 items-center justify-end gap-1 border-t border-white/[0.06] pt-2 sm:w-auto sm:border-0 sm:pt-0">
                  <IconButton
                    label="انتقال به بالا"
                    onClick={() => handleSwapDraft(index, "up")}
                    disabled={index === 0}
                  >
                    <ArrowUp size={16} />
                  </IconButton>
                  <IconButton
                    label="انتقال به پایین"
                    onClick={() => handleSwapDraft(index, "down")}
                    disabled={index === items.length - 1}
                  >
                    <ArrowDown size={16} />
                  </IconButton>
                  <IconButton
                    label="حذف از مسیر"
                    tone="danger"
                    onClick={() => setRemoveTarget(item)}
                  >
                    <Trash2 size={16} />
                  </IconButton>
                </div>
              </li>
            ))}
          </ul>
        )}

        {addOpen && (
          <AddCourseModal
            existingIds={existingIds}
            onClose={() => setAddOpen(false)}
            onAdded={handleAddDraft}
          />
        )}

        {removeTarget && (
          <ConfirmRemoveDialog
            title={removeTarget.course.title}
            loading={false}
            onCancel={() => setRemoveTarget(null)}
            onConfirm={() => handleRemoveDraft(removeTarget)}
          />
        )}
      </section>
    );
  },
);

export default PathCoursesSection;

/* ================================================================== */
/*  Small building blocks                                              */
/* ================================================================== */

function CourseThumb({
  src,
  alt,
  className = "size-10",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`${className} shrink-0 rounded-lg object-cover`}
      />
    );
  }
  return (
    <div
      className={`${className} flex shrink-0 items-center justify-center rounded-lg bg-white/5`}
    >
      <BookOpen size={16} className="text-white/40" />
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  tone = "default",
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  tone?: "default" | "danger";
  children: ReactNode;
}) {
  const toneClass =
    tone === "danger"
      ? "text-rose-300 hover:bg-rose-400/10"
      : "text-white/50 hover:bg-white/10 hover:text-white";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`flex size-10 cursor-pointer items-center justify-center rounded-lg transition focus-visible:outline-2 focus-visible:outline-sky-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 sm:size-8 ${toneClass}`}
    >
      {children}
    </button>
  );
}

function ListSkeleton() {
  return (
    <ul className="mt-5 space-y-2" aria-label="در حال دریافت دوره‌ها">
      {[0, 1, 2].map((i) => (
        <li
          key={i}
          className="flex animate-pulse items-center gap-3 rounded-xl border border-white/[0.07] bg-background/40 p-3 motion-reduce:animate-none"
        >
          <div className="size-8 shrink-0 rounded-lg bg-white/10" />
          <div className="size-10 shrink-0 rounded-lg bg-white/10" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3 w-2/3 rounded bg-white/10" />
            <div className="h-2.5 w-1/3 rounded bg-white/[0.06]" />
          </div>
        </li>
      ))}
    </ul>
  );
}

function ModalShell({
  labelledBy,
  onClose,
  maxWidth = "sm:max-w-lg",
  children,
}: {
  labelledBy: string;
  onClose: () => void;
  maxWidth?: string;
  children: ReactNode;
}) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/65 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`flex max-h-[92dvh] w-full flex-col rounded-t-2xl border border-border bg-navy shadow-2xl sm:max-h-[85dvh] sm:rounded-2xl ${maxWidth}`}
      >
        <div
          aria-hidden
          className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-white/15 sm:hidden"
        />
        {children}
      </div>
    </div>
  );
}

function ConfirmRemoveDialog({
  title,
  loading,
  onCancel,
  onConfirm,
}: {
  title: string;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const headingId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  return (
    <ModalShell
      labelledBy={headingId}
      onClose={loading ? () => {} : onCancel}
      maxWidth="sm:max-w-sm"
    >
      <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex size-11 items-center justify-center rounded-xl bg-rose-400/10">
          <Trash2 size={20} className="text-rose-300" />
        </div>
        <h3 id={headingId} className="mt-4 text-base font-semibold text-white">
          حذف دوره از مسیر
        </h3>
        <p className="mt-2 text-sm leading-7 text-white/60">
          دوره «<span className="break-words text-white">{title}</span>» از این
          مسیر حذف می‌شود. خود دوره پاک نمی‌شود و می‌توانی دوباره اضافه‌اش کنی.
        </p>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 px-4 text-sm text-white/80 transition hover:bg-white/5 disabled:opacity-50 sm:h-10"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 text-sm font-semibold text-white transition hover:bg-rose-500/85 disabled:opacity-60 sm:h-10"
          >
            {loading && (
              <Loader2
                size={14}
                className="animate-spin motion-reduce:animate-none"
              />
            )}
            حذف از مسیر
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function AddCourseModal({
  existingIds,
  onClose,
  onAdded,
}: {
  existingIds: Set<string>;
  onClose: () => void;
  onAdded: (course: Course) => void;
}) {
  const headingId = useId();
  const searchRef = useRef<HTMLInputElement>(null);

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const data = await getAllCourses();
        if (!ignore) {
          setCourses(data);
          setError(null);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "دریافت دوره‌ها ناموفق بود.",
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const available = useMemo(
    () => courses.filter((c) => !existingIds.has(c.id)),
    [courses, existingIds],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return available;
    return available.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q),
    );
  }, [available, query]);

  const retry = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  const emptyText =
    courses.length > 0 && available.length === 0
      ? "همه دوره‌ها قبلا به این مسیر اضافه شده‌اند."
      : query.trim()
        ? "دوره‌ای با این عبارت پیدا نشد."
        : "دوره‌ای برای افزودن پیدا نشد.";

  return (
    <ModalShell labelledBy={headingId} onClose={onClose}>
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 pt-3 sm:px-5 sm:pt-5">
        <h3 id={headingId} className="text-base font-semibold text-white">
          افزودن دوره به مسیر
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="flex size-10 cursor-pointer items-center justify-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white sm:size-8"
        >
          <X size={18} />
        </button>
      </div>

      <div className="shrink-0 px-4 pt-3 sm:px-5">
        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            ref={searchRef}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی دوره..."
            aria-label="جستجوی دوره"
            className="h-11 w-full rounded-xl border border-border bg-background pr-9 pl-3 text-base text-white outline-none transition placeholder:text-white/30 focus:border-blue sm:h-10 sm:text-sm"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-1.5 rounded-lg border border-rose-400/20 bg-rose-400/[0.07] px-3 py-2 text-xs leading-6 text-rose-300"
          >
            <AlertCircle size={13} className="mt-1.5 shrink-0" />
            <span className="min-w-0 flex-1 break-words">{error}</span>
            {courses.length === 0 && (
              <button
                type="button"
                onClick={retry}
                className="shrink-0 cursor-pointer rounded-md px-2 py-0.5 text-[11px] text-rose-200 hover:bg-rose-400/10 hover:underline"
              >
                تلاش مجدد
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-3 min-h-[160px] flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5 sm:pb-5">
        {loading ? (
          <div className="flex min-h-[140px] items-center justify-center gap-2 text-sm text-muted">
            <Loader2
              size={16}
              className="animate-spin motion-reduce:animate-none"
            />
            در حال دریافت...
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-sm leading-7 text-muted">
            {emptyText}
          </p>
        ) : (
          <ul className="space-y-1.5">
            {filtered.map((course) => (
              <li key={course.id}>
                <button
                  type="button"
                  onClick={() => onAdded(course)}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-background/40 p-2.5 text-right transition hover:border-blue/40 hover:bg-blue/5 active:bg-blue/10"
                >
                  <CourseThumb
                    src={course.image}
                    alt={course.title}
                    className="size-11"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm leading-6 text-white">
                      {course.title}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                      {course.description}
                    </p>
                  </div>
                  <Plus size={16} className="shrink-0 text-sky" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ModalShell>
  );
}
