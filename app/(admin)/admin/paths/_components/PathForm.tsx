"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Trash2,
  Undo2,
  UploadCloud,
  X,
} from "lucide-react";

import { createPath, updatePath } from "../_services/paths.service";
import type { Path } from "../_types/path.types";

export type PathFormHandle = {
  hasChanges: boolean;
  save: () => Promise<void>;
  revert: () => void;
};

type FormValues = {
  key: string;
  title: string;
  description: string;
  isPublished: boolean;
};

type FieldName = "image" | "key" | "title" | "description";
type Errors = Partial<Record<FieldName, string>>;

const MAX_IMAGE_SIZE = 1024 * 1024;
const MAX_KEY = 50;
const MAX_TITLE = 50;
const MIN_DESCRIPTION = 1;
const MAX_DESCRIPTION = 500;
const KEY_PATTERN = /^[a-zA-Z0-9_-]+$/;

const FIELD_ORDER: FieldName[] = ["image", "key", "title", "description"];
const FIELD_IDS: Record<FieldName, string> = {
  image: "path-image",
  key: "path-key",
  title: "path-title",
  description: "path-description",
};

const faNum = (n: number) => n.toLocaleString("fa-IR");

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${faNum(bytes)} بایت`;
  if (bytes < 1024 * 1024) return `${faNum(Math.round(bytes / 1024))} کیلوبایت`;
  return `${faNum(Number((bytes / (1024 * 1024)).toFixed(1)))} مگابایت`;
};

const getInitialValues = (path?: Path): FormValues => ({
  key: path?.key ?? "",
  title: path?.title ?? "",
  description: path?.description ?? "",
  isPublished: path?.isPublished ?? false,
});

const inputBase =
  "w-full rounded-xl border bg-navy-dark text-sm text-white outline-none transition placeholder:text-muted/50 focus:ring-2";
const inputOk = "border-border focus:border-blue focus:ring-blue/20";
const inputBad =
  "border-rose-400/50 focus:border-rose-400 focus:ring-rose-400/15";

/* ------------------------------------------------------------------ */

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-navy p-4 sm:p-6">
      <div className="mb-5">
        <h2 className="text-base font-bold text-white">{title}</h2>
        {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({
  id,
  label,
  counter,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  counter?: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-white">
          {label}
        </label>
        {counter && (
          <span dir="ltr" className="text-[11px] text-muted">
            {counter}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          className="mt-2 flex items-center gap-1.5 text-xs text-rose-300"
        >
          <AlertCircle size={13} className="shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p className="mt-2 text-xs leading-5 text-amber-300/90">{hint}</p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */

interface PathFormProps {
  initialPath?: Path;
  onChangesChange?: (hasChanges: boolean) => void;
}

const PathForm = forwardRef<PathFormHandle, PathFormProps>(function PathForm(
  { initialPath, onChangesChange },
  ref,
) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEditMode = Boolean(initialPath);

  // snapshot وضعیت ذخیره‌شده — بعد از هر ذخیره موفق آپدیت می‌شه
  const [savedValues, setSavedValues] = useState<FormValues>(() =>
    getInitialValues(initialPath),
  );
  const [savedImage, setSavedImage] = useState<string | null>(
    initialPath?.image ?? null,
  );

  const [values, setValues] = useState<FormValues>(savedValues);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(savedImage);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {},
  );
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  /* ---------- derived ---------- */

  const trimmed = {
    key: values.key.trim(),
    title: values.title.trim(),
    description: values.description.trim(),
  };

  const hasChanges =
    trimmed.key !== savedValues.key ||
    trimmed.title !== savedValues.title ||
    trimmed.description !== savedValues.description ||
    values.isPublished !== savedValues.isPublished ||
    imagePreview !== savedImage;

  const errors: Errors = useMemo(() => {
    const e: Errors = {};
    if (!trimmed.key) e.key = "شناسه مسیر را وارد کنید.";
    else if (trimmed.key.length > MAX_KEY)
      e.key = `شناسه نباید بیشتر از ${faNum(MAX_KEY)} کاراکتر باشد.`;
    else if (!KEY_PATTERN.test(trimmed.key))
      e.key = "فقط حروف انگلیسی، عدد، - و _ مجاز است.";

    if (!trimmed.title) e.title = "عنوان مسیر را وارد کنید.";
    else if (trimmed.title.length > MAX_TITLE)
      e.title = `عنوان نباید بیشتر از ${faNum(MAX_TITLE)} کاراکتر باشد.`;

    if (trimmed.description.length < MIN_DESCRIPTION)
      e.description = `توضیحات باید حداقل ${faNum(MIN_DESCRIPTION)} کاراکتر باشد.`;
    else if (trimmed.description.length > MAX_DESCRIPTION)
      e.description = `توضیحات نباید بیشتر از ${faNum(MAX_DESCRIPTION)} کاراکتر باشد.`;

    if (!imagePreview) e.image = "انتخاب تصویر برای مسیر الزامی است.";
    return e;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trimmed.key, trimmed.title, trimmed.description, imagePreview]);

  const visibleError = (field: FieldName) =>
    touched[field] || submitAttempted ? errors[field] : undefined;

  const keyChangedInEdit =
    isEditMode && trimmed.key !== savedValues.key && trimmed.key.length > 0;

  const imageProblem = imageError ?? visibleError("image");

  /* ---------- effects ---------- */

  useEffect(() => {
    if (!serverError) return;
    const timer = window.setTimeout(() => setServerError(null), 5000);
    return () => window.clearTimeout(timer);
  }, [serverError]);

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  useEffect(() => {
    if (!hasChanges) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hasChanges]);

  useEffect(() => {
    onChangesChange?.(hasChanges);
  }, [hasChanges, onChangesChange]);

  /* ---------- handlers ---------- */

  const touch = (field: FieldName) =>
    setTouched((current) => ({ ...current, [field]: true }));

  const updateField = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    setServerError(null);
  };

  const processImage = (file?: File) => {
    if (!file) return;
    if (file.type !== "image/webp") {
      setImageError("فرمت تصویر باید WebP باشد.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("حجم تصویر نباید بیشتر از ۱ مگابایت باشد.");
      return;
    }
    setImageError(null);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const openFilePicker = () => fileInputRef.current?.click();

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    processImage(event.target.files?.[0]);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setIsDragging(false);
    processImage(event.dataTransfer.files?.[0]);
  };

  const dragProps = {
    onDragEnter: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      setIsDragging(true);
    },
    onDragOver: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      setIsDragging(true);
    },
    onDragLeave: (event: DragEvent<HTMLElement>) => {
      if (event.currentTarget.contains(event.relatedTarget as Node | null))
        return;
      setIsDragging(false);
    },
    onDrop: handleDrop,
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageError(null);
    touch("image");
  };

  const handleRestoreImage = () => {
    setImageFile(null);
    setImagePreview(savedImage);
    setImageError(null);
  };

  const handleRevert = () => {
    setValues(savedValues);
    setImageFile(null);
    setImagePreview(savedImage);
    setImageError(null);
    setTouched({});
    setSubmitAttempted(false);
    setServerError(null);
  };

  const handleSave = async () => {
    if (isSubmitting) return;
    setSubmitAttempted(true);

    const firstInvalid = FIELD_ORDER.find((field) => errors[field]);
    if (firstInvalid) {
      const element = document.getElementById(FIELD_IDS[firstInvalid]);
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
      element?.focus({ preventScroll: true });
      throw new Error("فرم نامعتبر است");
    }

    setIsSubmitting(true);
    setServerError(null);

    try {
      const payload = {
        key: trimmed.key,
        title: trimmed.title,
        description: trimmed.description,
        isPublished: values.isPublished,
        image: imageFile ?? undefined,
      };

      if (initialPath) {
        await updatePath(initialPath.id, payload);
      } else {
        await createPath({ ...payload, image: imageFile! });
      }

      // ✅ بعد از ذخیره موفق، snapshot رو آپدیت کن
      const newSavedValues: FormValues = {
        key: trimmed.key,
        title: trimmed.title,
        description: trimmed.description,
        isPublished: values.isPublished,
      };
      setSavedValues(newSavedValues);
      setValues(newSavedValues);

      // imagePreview جدید رو نگه دار (اگه فایل جدید آپلود شد، URL blob رو نگه دار؛
      // در غیر این صورت همون قبلی)
      setSavedImage(imagePreview);
      setImageFile(null);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "ذخیره اطلاعات با خطا مواجه شد.",
      );
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      hasChanges,
      save: handleSave,
      revert: handleRevert,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hasChanges, handleSave, handleRevert],
  );

  const canRestoreImage = Boolean(imageFile && savedImage);

  return (
    <div className="w-full">
      {serverError && (
        <div
          role="alert"
          className="fixed inset-x-4 top-4 z-[100] mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-rose-300/20 bg-[#241a1f]/95 p-4 text-sm text-rose-100 shadow-2xl backdrop-blur-xl"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-300" />
          <p className="min-w-0 flex-1 text-xs leading-6">{serverError}</p>
          <button
            type="button"
            onClick={() => setServerError(null)}
            aria-label="بستن"
            className="shrink-0 cursor-pointer rounded-lg p-1 text-white/50 transition hover:bg-white/10 hover:text-white"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <form
        id="path-form"
        onSubmit={(e) => {
          e.preventDefault();
          void handleSave().catch(() => {});
        }}
        noValidate
        className="space-y-5"
      >
        <Section title="اطلاعات اصلی">
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id="path-key"
                label="شناسه (Key)"
                error={visibleError("key")}
                hint={
                  keyChangedInEdit
                    ? "با تغییر شناسه، لینک‌های قبلی این مسیر ممکن است کار نکنند."
                    : undefined
                }
              >
                <input
                  id="path-key"
                  type="text"
                  dir="ltr"
                  inputMode="url"
                  enterKeyHint="next"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={MAX_KEY}
                  value={values.key}
                  onChange={(event) => updateField("key", event.target.value)}
                  onBlur={() => touch("key")}
                  placeholder="frontend"
                  aria-invalid={Boolean(visibleError("key"))}
                  className={`${inputBase} h-12 px-4 text-left ${
                    visibleError("key") ? inputBad : inputOk
                  }`}
                />
              </Field>

              <Field
                id="path-title"
                label="عنوان"
                counter={
                  values.title.length >= 35
                    ? `${values.title.length}/${MAX_TITLE}`
                    : undefined
                }
                error={visibleError("title")}
              >
                <input
                  id="path-title"
                  type="text"
                  enterKeyHint="next"
                  maxLength={MAX_TITLE}
                  value={values.title}
                  onChange={(event) => updateField("title", event.target.value)}
                  onBlur={() => touch("title")}
                  placeholder="مثلاً مسیر یادگیری فرانت‌اند"
                  aria-invalid={Boolean(visibleError("title"))}
                  className={`${inputBase} h-12 px-4 ${
                    visibleError("title") ? inputBad : inputOk
                  }`}
                />
              </Field>
            </div>

            <Field
              id="path-description"
              label="توضیحات"
              counter={
                values.description.length > 0
                  ? `${values.description.length}/${MAX_DESCRIPTION}`
                  : undefined
              }
              error={visibleError("description")}
            >
              <textarea
                id="path-description"
                rows={5}
                maxLength={MAX_DESCRIPTION}
                value={values.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                onBlur={() => touch("description")}
                placeholder="این مسیر برای چه کسانی است و چه چیزی یاد می‌گیرند؟"
                aria-invalid={Boolean(visibleError("description"))}
                className={`${inputBase} resize-none px-4 py-3 leading-7 ${
                  visibleError("description") ? inputBad : inputOk
                }`}
              />
            </Field>
          </div>
        </Section>

        <Section title="تصویر مسیر" hint="فرمت WebP و حداکثر حجم ۱ مگابایت">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/webp"
            onChange={handleImageChange}
            className="hidden"
          />

          {imagePreview ? (
            <div
              {...dragProps}
              className={[
                "overflow-hidden rounded-xl border bg-navy-dark transition-colors",
                isDragging
                  ? "border-blue ring-2 ring-blue/25"
                  : imageProblem
                    ? "border-rose-400/50"
                    : "border-border",
              ].join(" ")}
            >
              <div className="relative h-40 w-full bg-black/30 sm:h-48">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="پیش‌نمایش تصویر مسیر"
                  className="size-full object-cover"
                />
                <span
                  className={`absolute right-3 top-3 rounded-lg px-2.5 py-1 text-[11px] font-medium backdrop-blur ${
                    imageFile
                      ? "bg-blue/80 text-white"
                      : "bg-black/60 text-white/80"
                  }`}
                >
                  {imageFile ? "تصویر جدید" : "تصویر فعلی"}
                </span>
                {isDragging && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-navy-dark/85 backdrop-blur-sm">
                    <UploadCloud size={28} className="text-sky" />
                    <span className="text-sm font-semibold text-white">
                      رها کنید تا جایگزین شود
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3 border-t border-border p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue/15 text-sky">
                    <ImageIcon size={18} />
                  </span>
                  <div className="min-w-0">
                    <p
                      dir="auto"
                      className="truncate text-sm font-medium text-white"
                    >
                      {imageFile?.name ?? "تصویر ذخیره‌شده مسیر"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {imageFile
                        ? `WebP · ${formatFileSize(imageFile.size)}`
                        : "برای تغییر، تصویر جدید را انتخاب یا اینجا رها کنید"}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {canRestoreImage && (
                    <button
                      type="button"
                      onClick={handleRestoreImage}
                      className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-xs text-white/60 transition hover:bg-white/10 hover:text-white sm:flex-none"
                    >
                      <Undo2 size={14} />
                      تصویر قبلی
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border bg-navy px-3.5 text-xs font-medium text-white transition hover:border-blue hover:bg-blue/10 sm:flex-none"
                  >
                    <RefreshCw size={14} />
                    تغییر تصویر
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    aria-label="حذف تصویر"
                    title="حذف تصویر"
                    className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-rose-300 transition hover:bg-rose-400/10"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              id="path-image"
              type="button"
              onClick={openFilePicker}
              {...dragProps}
              aria-invalid={Boolean(imageProblem)}
              className={[
                "group flex h-44 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-4 text-center transition-all",
                isDragging
                  ? "border-blue bg-blue/10 ring-2 ring-blue/20"
                  : imageProblem
                    ? "border-rose-400/50 bg-rose-400/[0.03]"
                    : "border-border bg-navy-dark/70 hover:border-blue hover:bg-blue/5",
              ].join(" ")}
            >
              <span
                className={`mb-3 flex size-11 items-center justify-center rounded-xl transition-transform ${
                  isDragging
                    ? "scale-110 bg-blue/25 text-sky"
                    : "bg-blue/15 text-sky group-hover:scale-105"
                }`}
              >
                <UploadCloud size={22} />
              </span>
              <span className="text-sm font-semibold text-white">
                {isDragging ? "تصویر را رها کنید" : "انتخاب تصویر مسیر"}
              </span>
              <span className="mt-1.5 text-xs leading-5 text-muted">
                <span className="hidden sm:inline">
                  تصویر را بکشید و اینجا رها کنید، یا کلیک کنید
                </span>
                <span className="sm:hidden">برای انتخاب تصویر لمس کنید</span>
              </span>
              <span className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] text-white/50">
                <span className="rounded-md border border-white/10 px-2 py-0.5">
                  WebP
                </span>
                <span className="rounded-md border border-white/10 px-2 py-0.5">
                  حداکثر ۱ مگابایت
                </span>
              </span>
            </button>
          )}

          {imageProblem && (
            <p
              role="alert"
              className="mt-3 flex items-center gap-1.5 text-xs text-rose-300"
            >
              <AlertCircle size={13} className="shrink-0" />
              {imageProblem}
            </p>
          )}
        </Section>

        <button
          type="button"
          role="switch"
          aria-checked={values.isPublished}
          onClick={() => updateField("isPublished", !values.isPublished)}
          className={[
            "flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 text-right transition-colors sm:p-5",
            values.isPublished
              ? "border-blue/40 bg-blue/[0.07]"
              : "border-border bg-navy hover:border-blue/40",
          ].join(" ")}
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-white">
              انتشار مسیر
            </span>
            <span className="mt-1 block text-xs text-muted">
              {values.isPublished
                ? "برای همه کاربران نمایش داده می‌شود."
                : "پیش‌نویس است و فقط شما آن را می‌بینید."}
            </span>
          </span>
          <span
            dir="ltr"
            aria-hidden="true"
            className={`relative flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-200 ${
              values.isPublished ? "bg-blue" : "bg-border"
            }`}
          >
            <span
              className={`size-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                values.isPublished ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </span>
        </button>
      </form>
    </div>
  );
});

export default PathForm;
