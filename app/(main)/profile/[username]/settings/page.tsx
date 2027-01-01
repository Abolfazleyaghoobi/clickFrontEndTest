"use client";

/* eslint-disable @next/next/no-img-element */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  FiAlertCircle,
  FiArrowRight,
  FiArrowUpRight,
  FiAtSign,
  FiCamera,
  FiCheck,
  FiCheckCircle,
  FiGlobe,
  FiEdit2,
  FiExternalLink,
  FiFolder,
  FiLink,
  FiPlus,
  FiTrash2,
  FiPhone,
  FiSave,
  FiUser,
  FiX,
  FiInfo,
} from "react-icons/fi";
import { FaGithub } from "react-icons/fa";
import { Avatar as WinkfoldAvatar, ALL_AVATARS } from "@winkfold/avatars";

import {
  getProfile,
  updateProfile,
  updateAccount,
  createProject,
  updateProject,
  deleteProject,
  sendCodeForChange,
  verifyCodeForChange,
  resolveAssetUrl,
} from "../api/profile.api";

import type {
  BackendUser,
  UpdateProfilePayload,
  UpdateAccountPayload,
  BackendProject,
  ProjectPayload,
} from "../api/profile.api";

import ProfileStatus from "../_components/profile-status";

/* ---------- Types & constants ---------- */

type ProfileState = {
  name: string;
  username: string;
  phone: string;
  bio: string;
  githubUrl: string;
  portfolioUrl: string;
  avatarUrl: string;
  bannerUrl: string;
};

type FieldName = "name" | "username" | "phone" | "githubUrl" | "portfolioUrl";
type Errors = Partial<Record<FieldName, string>>;
type Notice = { type: "success" | "error"; text: string };
type PhoneDialogStep = "phone" | "code" | "verified";

const FIELD_ORDER: FieldName[] = [
  "name",
  "username",
  "phone",
  "githubUrl",
  "portfolioUrl",
];

const FIELD_IDS: Record<FieldName | "bio", string> = {
  name: "profile-name",
  username: "profile-username",
  phone: "profile-phone",
  bio: "profile-bio",
  githubUrl: "profile-github",
  portfolioUrl: "profile-portfolio",
};

const USERNAME_MAX_LENGTH = 12;
const PHONE_LENGTH = 11;
const PHONE_CODE_MAX_LENGTH = 8;
const BIO_MAX_LENGTH = 300;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const AVATAR_MAX_DIMENSION = 800;
const BANNER_MAX_DIMENSION = 1920;
const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp";

const inputClass = `
  w-full min-w-0 bg-transparent
  text-base text-foreground placeholder:text-muted/60 sm:text-sm
  outline-none
  [color-scheme:dark]
  [&:-webkit-autofill]:[-webkit-text-fill-color:var(--foreground)]
  [&:-webkit-autofill]:[transition:background-color_9999s_ease-in-out_0s]
`;

/* ---------- Helpers ---------- */

const toFa = (value: number | string) =>
  String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

const toEnglishDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

function mapProfileToState(user: BackendUser): ProfileState {
  return {
    name: user.profile.display_name || user.username,
    username: user.username,
    phone: user.phone || "",
    bio: user.profile.bio || "",
    githubUrl: user.profile.github_url || "",
    portfolioUrl: user.profile.portolio_url || "",
    avatarUrl: resolveAssetUrl(user.profile.avatar_url),
    bannerUrl: resolveAssetUrl(user.profile.banner_url),
  };
}

function isValidUrl(value: string): boolean {
  if (!value.trim()) return true;
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function validate(profile: ProfileState, initial: ProfileState): Errors {
  const errors: Errors = {};

  const name = profile.name.trim();
  const username = profile.username.trim();
  const phone = profile.phone.trim();
  const github = profile.githubUrl.trim();
  const portfolio = profile.portfolioUrl.trim();

  if (name !== initial.name && !name) {
    errors.name = "نام نمایشی نمی‌تواند خالی باشد.";
  }

  if (username !== initial.username && !/^[a-zA-Z0-9_]{3,12}$/.test(username)) {
    errors.username = "۳ تا ۱۲ کاراکتر؛ فقط حروف انگلیسی، عدد و _ مجاز است.";
  }

  if (phone !== initial.phone && !/^09\d{9}$/.test(phone)) {
    errors.phone = "شماره باید با ۰۹ شروع شود و ۱۱ رقم باشد.";
  }

  if (github !== initial.githubUrl && !isValidUrl(github)) {
    errors.githubUrl = "آدرس معتبر نیست؛ با https:// شروع کن.";
  }

  if (portfolio !== initial.portfolioUrl && !isValidUrl(portfolio)) {
    errors.portfolioUrl = "آدرس معتبر نیست؛ با https:// شروع کن.";
  }

  return errors;
}

function focusById(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.focus({ preventScroll: true });
}

async function convertToWebp(file: File, maxDimension: number): Promise<File> {
  const bitmap = await createImageBitmap(file);

  const scale = Math.min(
    1,
    maxDimension / Math.max(bitmap.width, bitmap.height),
  );

  if (file.type === "image/webp" && scale === 1) {
    bitmap.close();
    return file;
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("canvas-unavailable");
  }

  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.9),
  );

  if (!blob) throw new Error("convert-failed");

  const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
  return new File([blob], `${baseName}.webp`, { type: "image/webp" });
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("read-failed"));
    reader.onerror = () => reject(new Error("read-failed"));
    reader.readAsDataURL(file);
  });
}

/* ---------- UI building blocks ---------- */

function Shell({ children }: { children: ReactNode }) {
  return (
    <main
      dir="rtl"
      className="relative min-h-[100dvh] overflow-x-clip bg-navy-dark text-foreground"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-blue/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-sky/10 blur-[100px]" />
      </div>

      <div className="relative z-10 w-full px-3 pb-8 pt-4 sm:px-5 sm:pb-10 sm:pt-6 lg:px-8 xl:px-10">
        {children}
      </div>
    </main>
  );
}

function Card({
  title,
  desc,
  children,
  action,
}: {
  title: string;
  desc?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-border bg-white/[0.02] p-5 shadow-[0_25px_60px_rgba(0,0,0,0.25)] backdrop-blur-xl sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-foreground">{title}</h2>
          {desc && <p className="mt-1 text-xs leading-6 text-muted">{desc}</p>}
        </div>
        {action}
      </div>

      {children}
    </section>
  );
}

type FieldProps = {
  id: string;
  label: string;
  icon: ReactNode;
  error?: string;
  hint?: ReactNode;
  trailing?: ReactNode;
  labelEnd?: ReactNode;
  multiline?: boolean;
  children: ReactNode;
};

function Field({
  id,
  label,
  icon,
  error,
  hint,
  trailing,
  labelEnd,
  multiline,
  children,
}: FieldProps) {
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-xs font-medium text-muted">
          {label}
        </label>
        {labelEnd}
      </div>

      <div
        className={`
    group flex gap-2.5 rounded-xl border px-3.5 py-3
    min-h-[46px]
    transition-colors duration-200
    ${multiline ? "items-start" : "items-center"}
    ${
      error
        ? "border-red-400/50 bg-red-500/[0.04]"
        : "border-border bg-white/[0.02] focus-within:border-blue/50 focus-within:bg-white/[0.04]"
    }
  `}
      >
        <span
          className={`
            shrink-0 transition-colors duration-200
            ${multiline ? "mt-1" : ""}
            ${error ? "text-red-400" : "text-muted group-focus-within:text-blue"}
          `}
        >
          {icon}
        </span>

        {children}
        {trailing}
      </div>

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-5 text-red-400"
        >
          <FiAlertCircle size={13} className="mt-0.5 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className="mt-1.5 text-[11px] leading-5 text-muted/80"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function Counter({ value, max }: { value: number; max: number }) {
  return (
    <span
      className={`inline-flex h-6 shrink-0 items-center font-mono text-[10px] tabular-nums ${
        value === max ? "text-sky" : "text-muted/60"
      }`}
    >
      {value}/{max}
    </span>
  );
}

function SettingsSkeleton() {
  return (
    <Shell>
      <div className="animate-pulse space-y-5" aria-busy="true">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-white/[0.06]" />
          <div className="space-y-2">
            <div className="h-4 w-32 rounded bg-white/[0.06]" />
            <div className="h-3 w-48 rounded bg-white/[0.04]" />
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-border bg-white/[0.02]">
          <div className="h-36 bg-white/[0.05] sm:h-48" />
          <div className="space-y-3 p-5">
            <div className="-mt-14 size-24 rounded-3xl bg-white/[0.08] sm:size-28" />
            <div className="h-4 w-40 rounded bg-white/[0.06]" />
            <div className="h-3 w-24 rounded bg-white/[0.04]" />
          </div>
        </div>

        {[0, 1].map((i) => (
          <div
            key={i}
            className="space-y-4 rounded-3xl border border-border bg-white/[0.02] p-6"
          >
            <div className="h-4 w-32 rounded bg-white/[0.06]" />
            <div className="h-12 rounded-xl bg-white/[0.04]" />
            <div className="h-12 rounded-xl bg-white/[0.04]" />
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ---------- Projects ---------- */

type Project = { id: string; title: string; description: string; link: string };
type ProjectDraft = Omit<Project, "id">;
type DraftErrors = Partial<Record<keyof ProjectDraft, string>>;

function mapBackendProject(project: BackendProject): Project {
  return {
    id: String(project.id),
    title: project.title ?? "",
    description: project.description ?? "",
    link: project.project_url ?? "",
  };
}

const PROJECT_TITLE_MAX = 100;
const PROJECT_DESC_MAX = 1000;

function normalizeProjectUrl(value: string): string {
  const clean = value.trim();
  if (!clean) return "";
  return /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
}

function isValidProjectUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      url.hostname.includes(".")
    );
  } catch {
    return false;
  }
}

function getProjectHost(link: string): string {
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return link;
  }
}

function ProjectDialog({
  project,
  onClose,
  onSave,
  saving,
}: {
  project: Project | null;
  onClose: () => void;
  onSave: (draft: ProjectDraft) => Promise<boolean>;
  saving: boolean;
}) {
  const isEditing = Boolean(project);
  const [title, setTitle] = useState(project?.title ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [link, setLink] = useState(project?.link ?? "");
  const [errors, setErrors] = useState<DraftErrors>({});
  const titleRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    titleRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  function clearError(field: keyof ProjectDraft) {
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.stopPropagation();
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    const cleanLink = normalizeProjectUrl(link);
    const next: DraftErrors = {};
    if (!cleanTitle) next.title = "عنوان پروژه را بنویس.";
    if (!cleanDescription) next.description = "توضیح پروژه را وارد کن.";
    if (!cleanLink) next.link = "لینک پروژه را وارد کن.";
    else if (!isValidProjectUrl(cleanLink))
      next.link = "لینک معتبر نیست؛ مثلاً https://example.com";
    if (Object.keys(next).length) {
      setErrors(next);
      if (next.title) titleRef.current?.focus();
      return;
    }
    void onSave({
      title: cleanTitle,
      description: cleanDescription,
      link: cleanLink,
    });
  }

  const fieldClass = (invalid: boolean) =>
    `rounded-xl border px-3.5 py-3 transition-colors ${invalid ? "border-red-400/50 bg-red-500/[0.04]" : "border-border bg-white/[0.02] focus-within:border-blue/50 focus-within:bg-white/[0.04]"}`;

  return createPortal(
    <div
      dir="rtl"
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-dialog-title"
    >
      <button
        type="button"
        aria-label="بستن"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-border bg-navy-dark text-foreground shadow-2xl sm:max-w-lg sm:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h3 id="project-dialog-title" className="text-sm font-bold">
            {isEditing ? "ویرایش پروژه" : "افزودن پروژه"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-white/[0.06] hover:text-foreground"
          >
            <FiX size={18} />
          </button>
        </div>
        <div className="space-y-4 overflow-y-auto px-5 py-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="project-title"
                className="text-xs font-medium text-muted"
              >
                عنوان پروژه
              </label>
              <span className="font-mono text-[10px] tabular-nums text-muted/60">
                {toFa(title.length)}/{toFa(PROJECT_TITLE_MAX)}
              </span>
            </div>
            <div className={fieldClass(Boolean(errors.title))}>
              <input
                ref={titleRef}
                id="project-title"
                value={title}
                maxLength={PROJECT_TITLE_MAX}
                placeholder="مثلاً: اپلیکیشن آب‌وهوا"
                onChange={(event) => {
                  setTitle(event.target.value);
                  clearError("title");
                }}
                className={inputClass}
              />
            </div>
            {errors.title && (
              <p role="alert" className="mt-1.5 text-[11px] text-red-400">
                {errors.title}
              </p>
            )}
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="project-description"
                className="text-xs font-medium text-muted"
              >
                توضیحات
              </label>
              <span className="font-mono text-[10px] tabular-nums text-muted/60">
                {toFa(description.length)}/{toFa(PROJECT_DESC_MAX)}
              </span>
            </div>
            <div className={fieldClass(Boolean(errors.description))}>
              <textarea
                id="project-description"
                value={description}
                maxLength={PROJECT_DESC_MAX}
                rows={4}
                placeholder="درباره کاری که پروژه انجام می‌دهد توضیح بده..."
                onChange={(event) => {
                  setDescription(event.target.value);
                  clearError("description");
                }}
                className={`${inputClass} resize-none leading-7`}
              />
            </div>
            {errors.description && (
              <p role="alert" className="mt-1.5 text-[11px] text-red-400">
                {errors.description}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="project-link"
              className="mb-1.5 block text-xs font-medium text-muted"
            >
              لینک پروژه
            </label>
            <div
              className={`${fieldClass(Boolean(errors.link))} flex items-center gap-2.5`}
            >
              <FiLink size={17} className="shrink-0 text-muted" />
              <input
                id="project-link"
                dir="ltr"
                type="text"
                inputMode="url"
                autoCapitalize="none"
                value={link}
                placeholder="github.com/username/project"
                onChange={(event) => {
                  setLink(event.target.value);
                  clearError("link");
                }}
                className={`${inputClass} text-left`}
              />
            </div>
            {errors.link ? (
              <p role="alert" className="mt-1.5 text-[11px] text-red-400">
                {errors.link}
              </p>
            ) : (
              <p className="mt-1.5 text-[11px] text-muted/80">
                لینک گیت‌هاب، دمو یا وب‌سایت پروژه؛ نوشتن https:// لازم نیست.
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-border bg-white/[0.02] px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:pb-3.5">
          <button
            type="button"
            onClick={onClose}
            className="h-11 cursor-pointer rounded-xl px-4 text-sm font-medium text-muted transition-colors hover:bg-white/[0.06] hover:text-foreground"
          >
            انصراف
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : isEditing ? (
              <FiCheck size={16} />
            ) : (
              <FiPlus size={16} />
            )}
            {saving
              ? "در حال ذخیره..."
              : isEditing
                ? "ذخیره تغییرات"
                : "افزودن پروژه"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}

function ProjectItem({
  project,
  confirming,
  onEdit,
  onAskDelete,
  onCancelDelete,
  onConfirmDelete,
}: {
  project: Project;
  confirming: boolean;
  onEdit: () => void;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}) {
  return (
    <article className="group flex min-w-0 flex-col rounded-2xl border border-border bg-white/[0.02] p-4 transition-colors hover:border-blue/30">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue/10 text-sky">
          <FiFolder size={18} />
        </span>
        <h3 className="min-w-0 flex-1 break-words pt-2 text-sm font-bold leading-6">
          {project.title}
        </h3>
        {!confirming && (
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={onEdit}
              aria-label={`ویرایش ${project.title}`}
              className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-blue/10 hover:text-sky"
            >
              <FiEdit2 size={15} />
            </button>
            <button
              type="button"
              onClick={onAskDelete}
              aria-label={`حذف ${project.title}`}
              className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              <FiTrash2 size={15} />
            </button>
          </div>
        )}
      </div>
      <p className="mt-3 line-clamp-3 whitespace-pre-wrap break-words text-xs leading-7 text-muted">
        {project.description}
      </p>
      <div className="mt-auto pt-4">
        {confirming ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 rounded-xl border border-red-400/25 bg-red-500/[0.06] px-3 py-2"
          >
            <span className="text-xs text-red-300">این پروژه حذف شود؟</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onCancelDelete}
                className="h-8 cursor-pointer rounded-lg px-3 text-xs text-muted transition-colors hover:bg-white/[0.06] hover:text-foreground"
              >
                نه
              </button>
              <button
                type="button"
                onClick={onConfirmDelete}
                className="h-8 cursor-pointer rounded-lg bg-red-500/90 px-3 text-xs font-semibold text-white transition-colors hover:bg-red-500"
              >
                حذف
              </button>
            </div>
          </div>
        ) : (
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
            className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-border bg-white/[0.03] px-2.5 py-1.5 text-xs text-sky transition-colors hover:border-blue/40 hover:text-blue"
          >
            <FiExternalLink size={13} className="shrink-0" />
            <span className="truncate">{getProjectHost(project.link)}</span>
          </a>
        )}
      </div>
    </article>
  );
}

function ProjectsSection({
  projects,
  loaded,
  onSave,
  onDelete,
}: {
  projects: Project[];
  loaded: boolean;
  onSave: (project: Project | null, draft: ProjectDraft) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
}) {
  const [dialog, setDialog] = useState<{
    open: boolean;
    project: Project | null;
  }>({ open: false, project: null });
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const openCreate = useCallback(
    () => setDialog({ open: true, project: null }),
    [],
  );
  const closeDialog = useCallback(() => {
    if (!saving) setDialog({ open: false, project: null });
  }, [saving]);

  useEffect(() => {
    window.addEventListener("open-project-dialog", openCreate);
    return () => window.removeEventListener("open-project-dialog", openCreate);
  }, [openCreate]);

  async function handleSave(draft: ProjectDraft): Promise<boolean> {
    if (saving) return false;
    setSaving(true);
    try {
      const success = await onSave(dialog.project, draft);
      if (success) closeDialog();
      return success;
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (deletingId) return;
    setDeletingId(id);
    try {
      if (await onDelete(id)) setConfirmId(null);
    } finally {
      setDeletingId(null);
    }
  }

  const addButton = (
    <button
      type="button"
      onClick={openCreate}
      className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-blue px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue/90"
    >
      <FiPlus size={15} />
      افزودن
    </button>
  );

  return (
    <div id="projects-section" className="scroll-mt-6">
      <Card
        title="پروژه‌های من"
        desc={
          projects.length
            ? `${toFa(projects.length)} پروژه در پروفایلت نمایش داده می‌شود.`
            : "پروژه‌هایی که ساخته‌ای را به پروفایلت اضافه کن."
        }
        action={projects.length > 0 ? addButton : undefined}
      >
        {!loaded ? (
          <div className="grid gap-3 md:grid-cols-2">
            <div className="h-40 animate-pulse rounded-2xl bg-white/[0.04]" />
            <div className="h-40 animate-pulse rounded-2xl bg-white/[0.04]" />
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center">
            <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-blue/10 text-sky">
              <FiFolder size={22} />
            </span>
            <p className="text-sm font-semibold">
              هنوز پروژه‌ای اضافه نکرده‌ای
            </p>
            <p className="mx-auto mt-1 max-w-xs text-xs leading-6 text-muted">
              اولین پروژه‌ات را اضافه کن تا دیگران کارهایت را در پروفایل ببینند.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-blue/90"
            >
              <FiPlus size={16} />
              افزودن پروژه
            </button>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {projects.map((project) => (
              <ProjectItem
                key={project.id}
                project={project}
                confirming={confirmId === project.id}
                onEdit={() => setDialog({ open: true, project })}
                onAskDelete={() => setConfirmId(project.id)}
                onCancelDelete={() => setConfirmId(null)}
                onConfirmDelete={() => void handleDelete(project.id)}
              />
            ))}
          </div>
        )}
      </Card>
      {dialog.open && (
        <ProjectDialog
          key={dialog.project?.id ?? "new"}
          project={dialog.project}
          onClose={closeDialog}
          onSave={handleSave}
          saving={saving}
        />
      )}
    </div>
  );
}

/* ---------- Phone edit dialog ---------- */

function PhoneEditDialog({
  open,
  currentPhone,
  draft,
  code,
  step,
  error,
  sending,
  verifying,
  saving,
  onDraftChange,
  onCodeChange,
  onClose,
  onSend,
  onVerify,
  onSave,
}: {
  open: boolean;
  currentPhone: string;
  draft: string;
  code: string;
  step: PhoneDialogStep;
  error: string;
  sending: boolean;
  verifying: boolean;
  saving: boolean;
  onDraftChange: (value: string) => void;
  onCodeChange: (value: string) => void;
  onClose: () => void;
  onSend: () => void;
  onVerify: () => void;
  onSave: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !sending && !verifying && !saving) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, sending, verifying, saving]);

  if (!open) return null;

  const busy = sending || verifying || saving;

  return createPortal(
    <div
      dir="rtl"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="phone-dialog-title"
    >
      <button
        type="button"
        aria-label="بستن"
        onClick={() => {
          if (!busy) onClose();
        }}
        className="absolute inset-0 cursor-default"
      />

      <div className="relative w-full max-w-md rounded-3xl border border-border bg-navy-dark text-foreground shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 id="phone-dialog-title" className="text-sm font-bold">
              تغییر شماره موبایل
            </h2>
            <p className="mt-1 text-[11px] text-muted">
              برای امنیت حساب، شماره جدید باید تأیید شود.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!busy) onClose();
            }}
            disabled={busy}
            className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-white/[0.06] hover:text-foreground disabled:opacity-50"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="space-y-4 px-5 py-5">
          {step === "phone" && (
            <div>
              <label
                htmlFor="phone-draft"
                className="mb-2 block text-xs font-medium text-muted"
              >
                شماره موبایل جدید
              </label>
              <input
                id="phone-draft"
                type="tel"
                dir="ltr"
                inputMode="numeric"
                maxLength={PHONE_LENGTH}
                value={draft}
                onChange={(event) => onDraftChange(event.target.value)}
                placeholder="09123456789"
                autoFocus
                className="h-12 w-full rounded-xl border border-border bg-white/[0.03] px-4 text-left text-sm text-foreground outline-none transition-colors focus:border-blue/50"
              />
              <p className="mt-2 text-[11px] leading-5 text-muted/80">
                شماره فعلی: <bdi dir="ltr">{currentPhone || "—"}</bdi>
              </p>
            </div>
          )}

          {step === "code" && (
            <div>
              <label
                htmlFor="phone-code"
                className="mb-2 block text-xs font-medium text-muted"
              >
                کد تأیید ارسال‌شده
              </label>
              <input
                id="phone-code"
                type="text"
                dir="ltr"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => onCodeChange(event.target.value)}
                placeholder="کد تأیید"
                autoFocus
                maxLength={PHONE_CODE_MAX_LENGTH}
                className="h-12 w-full rounded-xl border border-border bg-white/[0.03] px-4 text-center text-sm tracking-[0.35em] text-foreground outline-none transition-colors focus:border-blue/50"
              />
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[11px] leading-5 text-muted/80">
                  کد به شماره فعلی ارسال شد.
                </p>
                <button
                  type="button"
                  onClick={onSend}
                  disabled={sending}
                  className="shrink-0 text-[11px] font-semibold text-sky underline-offset-2 hover:text-blue hover:underline disabled:opacity-60"
                >
                  {sending ? "در حال ارسال…" : "ارسال مجدد"}
                </button>
              </div>
            </div>
          )}

          {step === "verified" && (
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                <FiCheckCircle />
                شماره تأیید شد
              </p>
              <p className="mt-2 text-xs text-muted">
                <bdi dir="ltr">{draft}</bdi> آماده ثبت است.
              </p>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-400/20 bg-red-400/[0.06] px-3 py-2 text-xs leading-6 text-red-300"
            >
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 border-t border-border px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="h-10 cursor-pointer rounded-xl px-4 text-xs text-muted transition-colors hover:bg-white/[0.06] disabled:opacity-50"
          >
            انصراف
          </button>

          {step === "phone" && (
            <button
              type="button"
              onClick={onSend}
              disabled={sending}
              className="h-10 flex-1 cursor-pointer rounded-xl bg-blue px-4 text-xs font-semibold text-white transition-colors hover:bg-blue/90 disabled:opacity-60"
            >
              {sending ? "در حال ارسال..." : "ارسال کد تأیید"}
            </button>
          )}

          {step === "code" && (
            <button
              type="button"
              onClick={onVerify}
              disabled={verifying || !code.trim()}
              className="h-10 flex-1 cursor-pointer rounded-xl bg-blue px-4 text-xs font-semibold text-white transition-colors hover:bg-blue/90 disabled:opacity-60"
            >
              {verifying ? "در حال بررسی..." : "تأیید کد"}
            </button>
          )}

          {step === "verified" && (
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="h-10 flex-1 cursor-pointer rounded-xl bg-blue px-4 text-xs font-semibold text-white transition-colors hover:bg-blue/90 disabled:opacity-60"
            >
              {saving ? "در حال ثبت..." : "ثبت شماره جدید"}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Page ---------- */

export default function ProfileSettingsPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileState | null>(null);
  const [initialProfile, setInitialProfile] = useState<ProfileState | null>(
    null,
  );

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [avatarSearch, setAvatarSearch] = useState("");
  const [avatarPack, setAvatarPack] = useState("all");

  const [notice, setNotice] = useState<Notice | null>(null);
  const [loadError, setLoadError] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoaded, setProjectsLoaded] = useState(false);

  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {},
  );
  const [submitted, setSubmitted] = useState(false);

  const [phoneDialogOpen, setPhoneDialogOpen] = useState(false);
  const [phoneDraft, setPhoneDraft] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [phoneStep, setPhoneStep] = useState<PhoneDialogStep>("phone");
  const [phoneError, setPhoneError] = useState("");
  const [sendingPhoneCode, setSendingPhoneCode] = useState(false);
  const [verifyingPhoneCode, setVerifyingPhoneCode] = useState(false);
  const [savingPhone, setSavingPhone] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // ✅ flag های sync برای حذف عکس/بنر — بلافاصله ست می‌شوند
  const avatarRemovedRef = useRef(false);
  const bannerRemovedRef = useRef(false);

  /* ----- Fetch ----- */

  useEffect(() => {
    let isMounted = true;

    async function fetchMyProfile() {
      try {
        setIsLoading(true);
        setLoadError("");
        setProjectsLoaded(false);
        avatarRemovedRef.current = false;
        bannerRemovedRef.current = false;

        const response = await getProfile();

        if (!isMounted) return;

        if (!response) {
          throw new Error("اطلاعات حساب کاربری پیدا نشد.");
        }

        const mapped = mapProfileToState(response);

        setProfile(mapped);
        setInitialProfile(mapped);
        setProjects(
          Array.isArray(response.projects)
            ? response.projects.map(mapBackendProject)
            : [],
        );
        setProjectsLoaded(true);
      } catch (err) {
        if (!isMounted) return;

        setLoadError(
          err instanceof Error
            ? err.message
            : "دریافت اطلاعات حساب با خطا مواجه شد.",
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchMyProfile();

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  /* ----- Derived state ----- */

  const errors = useMemo<Errors>(
    () => (profile && initialProfile ? validate(profile, initialProfile) : {}),
    [profile, initialProfile],
  );

  const dirty = useMemo(() => {
    if (!profile || !initialProfile) return false;

    return (
      Boolean(avatarFile) ||
      Boolean(bannerFile) ||
      profile.name.trim() !== initialProfile.name ||
      profile.username.trim() !== initialProfile.username ||
      profile.phone.trim() !== initialProfile.phone ||
      profile.bio !== initialProfile.bio ||
      profile.githubUrl.trim() !== initialProfile.githubUrl ||
      profile.portfolioUrl.trim() !== initialProfile.portfolioUrl ||
      profile.avatarUrl !== initialProfile.avatarUrl ||
      profile.bannerUrl !== initialProfile.bannerUrl
    );
  }, [profile, initialProfile, avatarFile, bannerFile]);

  useEffect(() => {
    if (!dirty) return;

    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  useEffect(() => {
    if (notice?.type !== "success") return;

    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  /* ----- Handlers ----- */

  const visibleError = (name: FieldName) =>
    touched[name] || submitted ? errors[name] : undefined;

  const touch = (name: FieldName) =>
    setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }));

  function updateField(field: keyof ProfileState, value: string) {
    setProfile((current) =>
      current ? { ...current, [field]: value } : current,
    );

    setNotice((current) => (current?.type === "error" ? null : current));
  }

  async function handleImageChange(
    event: ChangeEvent<HTMLInputElement>,
    field: "avatarUrl" | "bannerUrl",
  ) {
    const input = event.currentTarget;
    const file = input.files?.[0];

    input.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice({
        type: "error",
        text: "فقط فایل تصویری می‌توانی انتخاب کنی.",
      });
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setNotice({
        type: "error",
        text: "حجم تصویر نباید بیشتر از ۵ مگابایت باشد.",
      });
      return;
    }

    try {
      const optimized = await convertToWebp(
        file,
        field === "avatarUrl" ? AVATAR_MAX_DIMENSION : BANNER_MAX_DIMENSION,
      );
      const preview = await readAsDataUrl(optimized);

      setProfile((current) =>
        current ? { ...current, [field]: preview } : current,
      );

      if (field === "avatarUrl") {
        setAvatarFile(optimized);
        avatarRemovedRef.current = false;
        setAvatarPickerOpen(false);
      } else {
        setBannerFile(optimized);
        bannerRemovedRef.current = false;
      }

      setNotice(null);
    } catch {
      setNotice({
        type: "error",
        text: "این تصویر پردازش نشد. یک عکس دیگر (JPG یا PNG) امتحان کن.",
      });
    }
  }

  function removeImage(field: "avatarUrl" | "bannerUrl") {
    if (isSaving) return;

    if (field === "avatarUrl") {
      setAvatarFile(null);
      avatarPickerOpen && setAvatarPickerOpen(false);
      avatarRemovedRef.current = true; // ✅ sync
      setProfile((current) =>
        current ? { ...current, avatarUrl: "" } : current,
      );
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    } else {
      setBannerFile(null);
      bannerRemovedRef.current = true; // ✅ sync
      setProfile((current) =>
        current ? { ...current, bannerUrl: "" } : current,
      );
      if (bannerInputRef.current) bannerInputRef.current.value = "";
    }

    setNotice(null);
  }

  function handleDiscard() {
    if (!initialProfile || isSaving) return;

    setProfile(initialProfile);
    setAvatarFile(null);
    setBannerFile(null);
    setAvatarPickerOpen(false);
    setAvatarSearch("");
    setAvatarPack("all");
    avatarRemovedRef.current = false; // ✅ reset
    bannerRemovedRef.current = false; // ✅ reset
    setTouched({});
    setSubmitted(false);
    setNotice(null);
  }

  /* ----- Phone dialog handlers ----- */

  function openPhoneDialog() {
    if (!profile) return;
    setPhoneDraft(profile.phone);
    setVerificationCode("");
    setPhoneStep("phone");
    setPhoneError("");
    setPhoneDialogOpen(true);
  }

  function closePhoneDialog() {
    if (sendingPhoneCode || verifyingPhoneCode || savingPhone) return;
    setPhoneDialogOpen(false);
  }

  function handlePhoneDraftChange(value: string) {
    setPhoneDraft(
      toEnglishDigits(value).replace(/\D/g, "").slice(0, PHONE_LENGTH),
    );
    setPhoneError("");
  }

  function handleVerificationCodeChange(value: string) {
    setVerificationCode(
      toEnglishDigits(value).replace(/\D/g, "").slice(0, PHONE_CODE_MAX_LENGTH),
    );
    setPhoneError("");
  }

  async function handleSendPhoneCode() {
    if (!profile) return;

    const phone = phoneDraft.trim();

    if (!/^09\d{9}$/.test(phone)) {
      setPhoneError("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.");
      return;
    }

    if (phone === profile.phone) {
      setPhoneError("شماره جدید با شماره فعلی یکسان است.");
      return;
    }

    setSendingPhoneCode(true);
    setPhoneError("");

    try {
      await sendCodeForChange();
      setPhoneStep("code");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "ارسال کد ناموفق بود.";

      const alreadySent =
        message.includes("قبلاً") ||
        message.includes("already") ||
        message.toLowerCase().includes("already sent") ||
        message.toLowerCase().includes("already requested");

      if (alreadySent) {
        setPhoneStep("code");
        setPhoneError("");
      } else {
        setPhoneError(message);
      }
    } finally {
      setSendingPhoneCode(false);
    }
  }

  async function handleVerifyPhoneCode() {
    if (!verificationCode.trim()) {
      setPhoneError("کد تأیید را وارد کنید.");
      return;
    }

    setVerifyingPhoneCode(true);
    setPhoneError("");

    try {
      await verifyCodeForChange(verificationCode);
      setPhoneStep("verified");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "کد تأیید معتبر نیست.";

      const lower = message.toLowerCase();

      if (lower.includes("expired")) {
        setPhoneError(
          "کد منقضی شده است. لطفاً دکمه «ارسال کد تأیید» را دوباره بزنید.",
        );
      } else if (lower.includes("invalid")) {
        setPhoneError("کد اشتباه است. دوباره بررسی کن.");
      } else {
        setPhoneError(message);
      }
    } finally {
      setVerifyingPhoneCode(false);
    }
  }

  async function handleSavePhone() {
    if (phoneStep !== "verified") return;

    setSavingPhone(true);
    setPhoneError("");

    try {
      await updateAccount({ phone: phoneDraft });

      const refreshedProfile = await getProfile();
      const mapped = mapProfileToState(refreshedProfile);

      setProfile(mapped);
      setInitialProfile(mapped);

      setPhoneDialogOpen(false);
      setPhoneError("");
      setPhoneStep("phone");
      setVerificationCode("");

      setNotice({
        type: "success",
        text: "شماره موبایل با موفقیت به‌روزرسانی شد.",
      });
    } catch (error) {
      setPhoneError(
        error instanceof Error ? error.message : "ثبت شماره جدید ناموفق بود.",
      );
    } finally {
      setSavingPhone(false);
    }
  }

  /* ----- Projects ----- */

  async function handleProjectSave(
    project: Project | null,
    draft: ProjectDraft,
  ): Promise<boolean> {
    const payload: ProjectPayload = {
      title: draft.title,
      description: draft.description,
      project_url: draft.link,
    };

    try {
      if (project) {
        const updated = await updateProject(project.id, payload);
        const mapped = mapBackendProject({
          ...updated,
          id: updated.id ?? project.id,
          title: updated.title ?? payload.title,
          description: updated.description ?? payload.description,
          project_url: updated.project_url ?? payload.project_url,
        });
        setProjects((current) =>
          current.map((item) => (item.id === project.id ? mapped : item)),
        );
      } else {
        const created = await createProject(payload);
        if (created.id === undefined || created.id === null) {
          throw new Error("پروژه ساخته شد اما شناسه آن از سرور دریافت نشد.");
        }
        setProjects((current) => [mapBackendProject(created), ...current]);
      }

      setNotice({
        type: "success",
        text: project
          ? "پروژه با موفقیت ویرایش شد."
          : "پروژه با موفقیت اضافه شد.",
      });
      return true;
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "ذخیره پروژه انجام نشد.",
      });
      return false;
    }
  }

  async function handleProjectDelete(id: string): Promise<boolean> {
    try {
      await deleteProject(id);
      setProjects((current) => current.filter((item) => item.id !== id));
      setNotice({ type: "success", text: "پروژه با موفقیت حذف شد." });
      return true;
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "حذف پروژه انجام نشد.",
      });
      return false;
    }
  }

  /* ----- Main form submit ----- */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!profile || !initialProfile || !dirty || isSaving) return;

    setSubmitted(true);

    const firstInvalid = FIELD_ORDER.find((name) => errors[name]);

    if (firstInvalid) {
      focusById(FIELD_IDS[firstInvalid]);
      return;
    }

    setNotice(null);
    setIsSaving(true);

    try {
      const accountPayload: UpdateAccountPayload = {};

      const username = profile.username.trim();

      if (username !== initialProfile.username) {
        accountPayload.username = username;
      }

      const profilePayload: UpdateProfilePayload = {};

      const name = profile.name.trim();
      const github = profile.githubUrl.trim();
      const portfolio = profile.portfolioUrl.trim();

      if (name !== initialProfile.name) {
        profilePayload.display_name = name;
      }

      if (profile.bio !== initialProfile.bio) {
        profilePayload.bio = profile.bio;
      }

      if (github !== initialProfile.githubUrl) {
        profilePayload.github_url = github;
      }

      if (portfolio !== initialProfile.portfolioUrl) {
        profilePayload.portolio_url = portfolio;
      }

      // ✅ آواتار: فایل جدید → ارسال فایل؛ حذف → null
      if (avatarFile) {
        profilePayload.avatar_url = avatarFile;
      } else if (avatarRemovedRef.current) {
        profilePayload.avatar_url = null;
      } else if (
        profile.avatarUrl.startsWith("winkfold:") &&
        profile.avatarUrl !== initialProfile.avatarUrl
      ) {
        profilePayload.avatar_url = profile.avatarUrl;
      }

      // ✅ بنر: فایل جدید → ارسال فایل؛ حذف → null
      if (bannerFile) {
        profilePayload.banner_url = bannerFile;
      } else if (bannerRemovedRef.current) {
        profilePayload.banner_url = null;
      }

      if (Object.keys(accountPayload).length > 0) {
        await updateAccount(accountPayload);
      }

      if (Object.keys(profilePayload).length > 0) {
        await updateProfile(profilePayload);
      }

      const updatedUser = await getProfile();
      const mapped = mapProfileToState(updatedUser);

      setProfile(mapped);
      setInitialProfile(mapped);

      setAvatarFile(null);
      setBannerFile(null);
      setAvatarPickerOpen(false);
      setAvatarSearch("");
      setAvatarPack("all");
      avatarRemovedRef.current = false; // ✅ reset بعد از ذخیره
      bannerRemovedRef.current = false; // ✅ reset بعد از ذخیره
      setTouched({});
      setSubmitted(false);

      setNotice({ type: "success", text: "تغییرات با موفقیت ذخیره شد." });

      if (updatedUser.username !== initialProfile.username) {
        router.replace(
          `/profile/${encodeURIComponent(updatedUser.username)}/settings`,
        );
      }
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error ? err.message : "ذخیره اطلاعات با خطا مواجه شد.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  /* ----- Loading / error states ----- */

  if (isLoading) return <SettingsSkeleton />;

  if (!profile || !initialProfile) {
    const message = (loadError || "").toLowerCase();
    const isUnauthorized =
      message.includes("token") ||
      message.includes("unauthorized") ||
      message.includes("دسترسی") ||
      message.includes("لاگین") ||
      message.includes("login") ||
      message.includes("401");

    if (isUnauthorized) {
      return (
        <ProfileStatus
          variant="unauthorized"
          backHref="/"
          backLabel="بازگشت به صفحه اصلی"
          onRetry={() => router.replace("/login")}
          retryLabel="ورود به حساب"
        />
      );
    }

    return (
      <ProfileStatus
        variant="error"
        errorMessage={loadError || "دریافت اطلاعات حساب امکان‌پذیر نبود."}
        backHref="/"
        backLabel="بازگشت به صفحه اصلی"
        onRetry={() => setReloadKey((key) => key + 1)}
        retryLabel="تلاش مجدد"
      />
    );
  }

  /* ----- Profile completion ----- */

  function handleChecklistAction(action: string) {
    switch (action) {
      case "name":
        focusById(FIELD_IDS.name);
        break;
      case "bio":
        focusById(FIELD_IDS.bio);
        break;
      case "avatar":
        avatarInputRef.current?.click();
        break;
      case "banner":
        bannerInputRef.current?.click();
        break;
      case "githubUrl":
        focusById(FIELD_IDS.githubUrl);
        break;
      case "portfolioUrl":
        focusById(FIELD_IDS.portfolioUrl);
        break;
    }
  }

  const checklist = [
    {
      label: "نام نمایشی",
      done: Boolean(profile.name.trim()),
      action: "name",
    },
    {
      label: "درباره من",
      done: Boolean(profile.bio.trim()),
      action: "bio",
    },
    {
      label: "عکس پروفایل",
      done: Boolean(profile.avatarUrl),
      action: "avatar",
    },
    {
      label: "کاور",
      done: Boolean(profile.bannerUrl),
      action: "banner",
    },
    {
      label: "GitHub",
      done: Boolean(profile.githubUrl.trim()),
      action: "githubUrl",
    },
    {
      label: "Portfolio",
      done: Boolean(profile.portfolioUrl.trim()),
      action: "portfolioUrl",
    },
  ];

  const doneCount = checklist.filter((item) => item.done).length;
  const completion = Math.round((doneCount / checklist.length) * 100);
  const missing = checklist.filter((item) => !item.done);

  const profileHref = `/profile/${encodeURIComponent(initialProfile.username)}`;
  const usernameChanged = profile.username.trim() !== initialProfile.username;

  return (
    <Shell>
      {/* Toast */}
      {notice && (
        <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
          <div
            role={notice.type === "error" ? "alert" : "status"}
            className={`
              pointer-events-auto flex w-full max-w-md animate-fade-in items-start gap-2.5
              rounded-2xl border px-4 py-3 text-sm leading-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl
              ${
                notice.type === "success"
                  ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                  : "border-red-400/30 bg-red-500/10 text-red-300"
              }
            `}
          >
            {notice.type === "success" ? (
              <FiCheckCircle size={18} className="mt-1 shrink-0" />
            ) : (
              <FiAlertCircle size={18} className="mt-1 shrink-0" />
            )}

            <p className="min-w-0 flex-1">{notice.text}</p>

            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="بستن پیام"
              className="mt-0.5 shrink-0 opacity-70 transition-opacity hover:opacity-100"
            >
              <FiX size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="mb-6 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={profileHref}
            aria-label="بازگشت به پروفایل"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-white/[0.03] text-muted transition-colors duration-200 hover:bg-white/[0.06] hover:text-foreground"
          >
            <FiArrowRight size={18} />
          </Link>

          <div className="min-w-0">
            <h1 className="truncate text-base font-bold sm:text-lg">
              ویرایش پروفایل
            </h1>
          </div>
        </div>

        <Link
          href={profileHref}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-sky transition-colors duration-200 hover:bg-sky/10 hover:text-blue"
        >
          <span className="hidden sm:inline">مشاهده پروفایل</span>
          <span className="sm:hidden">پروفایل</span>
          <FiArrowUpRight size={14} />
        </Link>
      </header>

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <form
          id="profile-settings-form"
          onSubmit={handleSubmit}
          noValidate
          className="min-w-0 space-y-5"
        >
          <div className="mb-4 flex items-start gap-3 rounded-3xl border border-blue/20 bg-blue/5 p-3.5">
            <FiInfo className="mt-0.5 h-5 w-5 shrink-0 text-blue" />

            <div>
              <p className="text-sm font-semibold text-foreground">
                راهنمای بارگذاری تصاویر
              </p>

              <p className="mt-1 text-xs leading-6 text-muted">
                فرمت تصاویر پروفایل و بنر باید WEBP باشد. لطفاً قبل از بارگذاری،
                تصاویر خود را به این فرمت تبدیل کنید.
              </p>
            </div>
          </div>

          {/* Hero: cover + avatar (live preview) */}
          <section className="overflow-hidden rounded-3xl border border-border bg-white/[0.02] shadow-[0_25px_60px_rgba(0,0,0,0.25)] backdrop-blur-xl">
            {/* Banner */}
            <div className="relative h-36 bg-gradient-to-br from-blue/30 via-navy-dark to-sky/20 sm:h-48">
              {profile.bannerUrl ? (
                <img
                  src={profile.bannerUrl}
                  alt="کاور پروفایل"
                  className="pointer-events-none absolute inset-0 size-full object-cover"
                />
              ) : null}

              <button
                type="button"
                onClick={() => bannerInputRef.current?.click()}
                aria-label="تغییر کاور پروفایل"
                className="group absolute inset-0 flex items-end justify-end bg-gradient-to-t from-navy-dark/70 via-transparent to-transparent p-3 text-right outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue"
              >
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-navy-dark/70 px-3 py-2 text-xs font-medium text-foreground backdrop-blur transition-colors duration-200 group-hover:border-sky/50 group-hover:bg-navy-dark/90">
                  <FiCamera size={14} />
                  {profile.bannerUrl ? "تغییر کاور" : "افزودن کاور"}
                </span>
              </button>

              {profile.bannerUrl && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage("bannerUrl");
                  }}
                  aria-label="حذف کاور"
                  title="حذف کاور"
                  className="absolute end-3 top-3 z-20 flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/75 text-white shadow-lg transition-colors hover:border-red-400 hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <FiX size={16} />
                </button>
              )}
            </div>

            <div className="px-5 pb-5 sm:px-6 sm:pb-6">
              <div className="relative z-10 -mt-12 inline-block sm:-mt-14">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  aria-label="تغییر عکس پروفایل"
                  className="group relative block size-24 shrink-0 overflow-hidden rounded-3xl bg-[#0b1220] ring-4 ring-navy-dark outline-none transition-transform duration-200 hover:scale-[1.03] focus-visible:ring-blue sm:size-28"
                >
                  {profile.avatarUrl.startsWith("winkfold:") ? (
                    <WinkfoldAvatar
                      avatar={profile.avatarUrl.slice("winkfold:".length).replace(":", "/")}
                      size={112}
                      shape="circle"
                      className="size-full"
                      aria-label="آواتار پروفایل"
                    />
                  ) : profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt="پیش‌نمایش عکس پروفایل"
                      className="size-full object-cover"
                    />
                  ) : (
                    <span className="flex size-full items-center justify-center text-muted">
                      <FiUser size={34} />
                    </span>
                  )}

                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-navy-dark/60 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <FiCamera size={22} className="text-foreground" />
                  </span>

                  <span className="pointer-events-none absolute bottom-1.5 end-1.5 flex size-7 items-center justify-center rounded-full bg-blue text-white shadow-lg">
                    <FiCamera size={13} />
                  </span>
                </button>

                {profile.avatarUrl && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage("avatarUrl");
                    }}
                    aria-label="حذف عکس پروفایل"
                    title="حذف عکس پروفایل"
                    className="absolute -end-2 -top-2 z-30 flex size-7 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/85 text-white shadow-lg transition-colors hover:border-red-400 hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <FiX size={14} />
                  </button>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-white/[0.03] px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-blue/50 hover:bg-blue/10 disabled:opacity-50"
                >
                  <FiCamera size={14} />
                  آپلود تصویر
                </button>
                <button
                  type="button"
                  onClick={() => setAvatarPickerOpen(true)}
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-xl border border-blue/30 bg-blue/10 px-3 py-2 text-xs font-semibold text-sky transition-colors hover:border-blue/60 hover:bg-blue/20 disabled:opacity-50"
                >
                  <FiUser size={14} />
                  انتخاب آواتار
                </button>
              </div>

              <div className="mt-3 min-w-0">
                <h2 className="truncate text-lg font-bold text-foreground">
                  {profile.name.trim() || "نام نمایشی"}
                </h2>

                <p
                  dir="ltr"
                  className="mt-0.5 truncate text-right text-sm text-muted"
                >
                  @{profile.username.trim() || "username"}
                </p>
              </div>
            </div>
          </section>

          {/* Profile info */}
          <Card
            title="اطلاعات پروفایل"
            desc="چیزهایی که بقیه در پروفایلت می‌بینند."
          >
            <div className="space-y-4">
              <Field
                id={FIELD_IDS.name}
                label="نام نمایشی"
                icon={<FiUser size={18} />}
                error={visibleError("name")}
              >
                <input
                  id={FIELD_IDS.name}
                  name="name"
                  value={profile.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  onBlur={() => touch("name")}
                  aria-invalid={!!visibleError("name")}
                  aria-describedby={
                    visibleError("name") ? `${FIELD_IDS.name}-error` : undefined
                  }
                  autoComplete="name"
                  enterKeyHint="next"
                  maxLength={60}
                  placeholder="نام و نام خانوادگی"
                  className={inputClass}
                />
              </Field>

              <Field
                id={FIELD_IDS.bio}
                label="درباره من"
                icon={<FiEditIcon />}
                multiline
                labelEnd={
                  <Counter value={profile.bio.length} max={BIO_MAX_LENGTH} />
                }
              >
                <textarea
                  id={FIELD_IDS.bio}
                  name="bio"
                  value={profile.bio}
                  onChange={(event) => updateField("bio", event.target.value)}
                  maxLength={BIO_MAX_LENGTH}
                  rows={4}
                  placeholder="کمی درباره خودت و علاقه‌مندی‌هات بنویس…"
                  className={`${inputClass} resize-none leading-7`}
                />
              </Field>
            </div>
          </Card>

          {/* Links */}
          <Card
            title="لینک‌ها"
            desc="اختیاری است. برای حذف یک لینک، آن را خالی کن."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id={FIELD_IDS.githubUrl}
                label="GitHub"
                icon={<FaGithub size={18} />}
                error={visibleError("githubUrl")}
              >
                <input
                  id={FIELD_IDS.githubUrl}
                  name="github_url"
                  type="url"
                  dir="ltr"
                  value={profile.githubUrl}
                  onChange={(event) =>
                    updateField("githubUrl", event.target.value)
                  }
                  onBlur={() => touch("githubUrl")}
                  aria-invalid={!!visibleError("githubUrl")}
                  aria-describedby={
                    visibleError("githubUrl")
                      ? `${FIELD_IDS.githubUrl}-error`
                      : undefined
                  }
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  placeholder="https://github.com/username"
                  className={`${inputClass} text-left`}
                />
              </Field>

              <Field
                id={FIELD_IDS.portfolioUrl}
                label="Portfolio"
                icon={<FiGlobe size={18} />}
                error={visibleError("portfolioUrl")}
              >
                <input
                  id={FIELD_IDS.portfolioUrl}
                  name="portolio_url"
                  type="url"
                  dir="ltr"
                  value={profile.portfolioUrl}
                  onChange={(event) =>
                    updateField("portfolioUrl", event.target.value)
                  }
                  onBlur={() => touch("portfolioUrl")}
                  aria-invalid={!!visibleError("portfolioUrl")}
                  aria-describedby={
                    visibleError("portfolioUrl")
                      ? `${FIELD_IDS.portfolioUrl}-error`
                      : undefined
                  }
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  placeholder="https://your-site.com"
                  className={`${inputClass} text-left`}
                />
              </Field>
            </div>
          </Card>

          {/* Projects */}
          <ProjectsSection
            projects={projects}
            loaded={projectsLoaded}
            onSave={handleProjectSave}
            onDelete={handleProjectDelete}
          />

          {/* Account */}
          <Card
            title="اطلاعات حساب"
            desc="برای ورود و بازیابی حساب استفاده می‌شود."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id={FIELD_IDS.username}
                label="نام کاربری"
                icon={<FiAtSign size={18} />}
                error={visibleError("username")}
                hint={
                  usernameChanged
                    ? "با تغییر نام کاربری، آدرس پروفایلت هم عوض می‌شود."
                    : "حروف انگلیسی، عدد و _"
                }
                labelEnd={
                  <Counter
                    value={profile.username.length}
                    max={USERNAME_MAX_LENGTH}
                  />
                }
              >
                <input
                  id={FIELD_IDS.username}
                  name="username"
                  dir="ltr"
                  value={profile.username}
                  onChange={(event) =>
                    updateField(
                      "username",
                      event.target.value.replace(/^@/, "").replace(/\s/g, ""),
                    )
                  }
                  onBlur={() => touch("username")}
                  aria-invalid={!!visibleError("username")}
                  aria-describedby={
                    visibleError("username")
                      ? `${FIELD_IDS.username}-error`
                      : `${FIELD_IDS.username}-hint`
                  }
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  maxLength={USERNAME_MAX_LENGTH}
                  placeholder="your_username"
                  className={`${inputClass} text-left`}
                />
              </Field>

              <Field
                id={FIELD_IDS.phone}
                label="شماره موبایل"
                icon={<FiPhone size={18} />}
                hint="برای تغییر شماره، روی ویرایش بزن و کد تأیید را وارد کن."
                labelEnd={
                  <button
                    type="button"
                    onClick={openPhoneDialog}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-blue/25 bg-blue/10 px-2 text-[10px] font-semibold text-sky transition-colors hover:bg-blue/20"
                  >
                    <FiEdit2 size={11} />
                    ویرایش
                  </button>
                }
              >
                <input
                  id={FIELD_IDS.phone}
                  type="tel"
                  dir="ltr"
                  value={profile.phone}
                  readOnly
                  aria-label="شماره موبایل"
                  className={`${inputClass} cursor-not-allowed text-left text-muted`}
                />
              </Field>
            </div>
          </Card>

          {avatarPickerOpen && createPortal(
            <div
              dir="rtl"
              className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="winkfold-picker-title"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setAvatarPickerOpen(false);
              }}
            >
              <section className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-border bg-navy-dark text-foreground shadow-2xl sm:rounded-3xl">
                <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                  <div>
                    <h3 id="winkfold-picker-title" className="text-sm font-bold">
                      انتخاب آواتار
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      از میان ۱۶۳ آواتار، طرح دلخواهت را انتخاب کن.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAvatarPickerOpen(false)}
                    aria-label="بستن"
                    className="flex size-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-white/[0.07] hover:text-foreground"
                  >
                    <FiX size={18} />
                  </button>
                </header>

                <div className="space-y-4 overflow-y-auto p-4 sm:p-5">
                  <input
                    type="search"
                    value={avatarSearch}
                    onChange={(event) => setAvatarSearch(event.target.value)}
                    placeholder="جست‌وجوی آواتار..."
                    className="h-11 w-full rounded-xl border border-border bg-white/[0.03] px-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-blue/60"
                  />

                  <div className="flex flex-wrap gap-2">
                    {[
                      ["all", "همه"],
                      ["doodles", "Doodles"],
                      ["blocks", "Blocks"],
                      ["profiles", "Profiles"],
                      ["bloom", "Bloom"],
                      ["stamps", "Stamps"],
                      ["pixels", "Pixels"],
                      ["blots", "Blots"],
                      ["bauhaus", "Bauhaus"],
                    ].map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setAvatarPack(key)}
                        className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                          avatarPack === key
                            ? "border-blue/50 bg-blue/15 text-sky"
                            : "border-border bg-white/[0.02] text-muted hover:bg-white/[0.06] hover:text-foreground"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6">
                    {ALL_AVATARS
                      .filter((item) =>
                        (avatarPack === "all" || item.pack === avatarPack) &&
                        (item.name.toLowerCase().includes(avatarSearch.trim().toLowerCase()) ||
                         item.slug.toLowerCase().includes(avatarSearch.trim().toLowerCase()) ||
                         item.pack.toLowerCase().includes(avatarSearch.trim().toLowerCase()))
                      )
                      .map((item) => {
                        const value = `winkfold:${item.id.replace("/", ":")}`;
                        const isSelected = profile.avatarUrl === value;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setProfile((current) =>
                                current ? { ...current, avatarUrl: value } : current
                              );
                              setAvatarFile(null);
                              avatarRemovedRef.current = false;
                              if (avatarInputRef.current) avatarInputRef.current.value = "";
                              setAvatarPickerOpen(false);
                              setAvatarSearch("");
                              setNotice(null);
                            }}
                            title={item.name}
                            aria-label={`انتخاب ${item.name}`}
                            aria-pressed={isSelected}
                            className={`group flex min-w-0 flex-col items-center gap-2 rounded-2xl border p-2 transition-colors ${
                              isSelected
                                ? "border-blue bg-blue/10"
                                : "border-border bg-white/[0.02] hover:border-blue/40 hover:bg-white/[0.05]"
                            }`}
                          >
                            <span className="relative block aspect-square w-full max-w-[92px] overflow-hidden rounded-xl bg-white/[0.04]">
                              <WinkfoldAvatar
                                avatar={item.id}
                                size={88}
                                shape="circle"
                                className="h-full w-full"
                              />
                              {isSelected && (
                                <span className="absolute inset-0 flex items-center justify-center bg-blue/20">
                                  <span className="flex size-7 items-center justify-center rounded-full bg-blue text-white">
                                    <FiCheck size={16} />
                                  </span>
                                </span>
                              )}
                            </span>
                            <span className="w-full truncate text-center text-[11px] text-muted group-hover:text-foreground">
                              {item.name}
                            </span>
                          </button>
                        );
                      })}
                  </div>

                  {ALL_AVATARS.filter((item) =>
                    (avatarPack === "all" || item.pack === avatarPack) &&
                    (item.name.toLowerCase().includes(avatarSearch.trim().toLowerCase()) ||
                     item.slug.toLowerCase().includes(avatarSearch.trim().toLowerCase()) ||
                     item.pack.toLowerCase().includes(avatarSearch.trim().toLowerCase()))
                  ).length === 0 && (
                    <p className="py-10 text-center text-sm text-muted">
                      آواتاری با این عبارت پیدا نشد.
                    </p>
                  )}
                </div>
              </section>
            </div>,
            document.body
          )}

          <input
            ref={avatarInputRef}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES}
            className="hidden"
            onChange={(event) => void handleImageChange(event, "avatarUrl")}
          />

          <input
            ref={bannerInputRef}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES}
            className="hidden"
            onChange={(event) => void handleImageChange(event, "bannerUrl")}
          />
        </form>

        {/* Aside */}
        <aside className="min-w-0 space-y-5 lg:sticky lg:top-6">
          <section className="rounded-3xl border border-border bg-white/[0.02] p-5 backdrop-blur-xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold">تکمیل پروفایل</h2>
              <span className="text-xs font-semibold tabular-nums text-sky">
                {toFa(completion)}٪
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completion}
              className="h-1.5 overflow-hidden rounded-full bg-white/10"
            >
              <div
                className={`h-full rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  completion === 100 ? "bg-emerald-400" : "bg-blue"
                }`}
                style={{ width: `${completion}%` }}
              />
            </div>

            {missing.length > 0 ? (
              <>
                <p className="mb-2.5 mt-4 text-[11px] text-muted">
                  برای کامل شدن، اینها را اضافه کن:
                </p>

                <div className="flex flex-wrap gap-2">
                  {missing.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleChecklistAction(item.action)}
                      className="rounded-lg border border-border bg-white/[0.03] px-2.5 py-1.5 text-xs text-muted transition-colors duration-200 hover:border-blue/50 hover:bg-blue/10 hover:text-foreground"
                    >
                      + {item.label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-4 flex items-center gap-1.5 text-xs text-emerald-400">
                <FiCheckCircle size={14} />
                پروفایلت کامل است. آفرین!
              </p>
            )}
          </section>

          <section className="rounded-3xl border border-border bg-white/[0.02] p-5 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue/15 text-sky">
                <FiFolder size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold">نمونه‌کارها</h2>
                <p className="mt-1 text-xs leading-6 text-muted">
                  پروژه‌هایت را به پروفایل اضافه کن.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                document
                  .getElementById("projects-section")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
                window.dispatchEvent(new Event("open-project-dialog"));
              }}
              className="mt-4 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-blue/30 bg-blue/10 px-4 text-xs font-semibold text-sky transition-colors hover:border-blue/50 hover:bg-blue/20"
            >
              <FiPlus size={15} />
              افزودن پروژه
            </button>
          </section>

          <section className="rounded-3xl border border-border bg-white/[0.02] p-5 backdrop-blur-xl">
            <div className="flex items-start gap-3">
              <div className="min-w-0">
                <h2 className="text-sm font-bold">تغییر رمز عبور</h2>
                <p className="mt-1 text-xs leading-6 text-muted">
                  برای تغییر رمز، از تیم پشتیبانی کمک بگیر.
                </p>

                <Link
                  href="/support"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sky transition-colors duration-200 hover:text-blue"
                >
                  ارتباط با پشتیبانی
                  <FiArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          </section>
        </aside>
      </div>

      {/* Sticky save bar */}
      <div
        aria-hidden={!dirty}
        className={`
          fixed inset-x-0 z-40 flex justify-center px-3
          bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-5
          transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
          ${
            dirty
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-6 opacity-0"
          }
        `}
      >
        <div className="flex w-full max-w-xl items-center gap-2 rounded-2xl border border-border bg-navy-dark/85 p-2.5 ps-4 shadow-[0_20px_60px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          <span className="relative flex size-2 shrink-0">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-sky opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-sky" />
          </span>

          <p className="min-w-0 flex-1 truncate text-xs text-foreground">
            تغییرات ذخیره‌نشده
          </p>

          <button
            type="button"
            onClick={handleDiscard}
            disabled={!dirty || isSaving}
            className="h-10 shrink-0 rounded-xl px-3.5 text-xs font-medium text-muted transition-colors duration-200 hover:bg-white/[0.06] hover:text-foreground disabled:opacity-50"
          >
            انصراف
          </button>

          <button
            type="submit"
            form="profile-settings-form"
            disabled={!dirty || isSaving}
            className="group flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue px-5 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(23,105,255,0.3)] transition-all duration-300 hover:bg-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <>
                <FiSave size={15} />
                ذخیره
              </>
            )}
          </button>
        </div>
      </div>

      {/* Phone edit dialog */}
      <PhoneEditDialog
        open={phoneDialogOpen}
        currentPhone={profile.phone}
        draft={phoneDraft}
        code={verificationCode}
        step={phoneStep}
        error={phoneError}
        sending={sendingPhoneCode}
        verifying={verifyingPhoneCode}
        saving={savingPhone}
        onDraftChange={handlePhoneDraftChange}
        onCodeChange={handleVerificationCodeChange}
        onClose={closePhoneDialog}
        onSend={() => void handleSendPhoneCode()}
        onVerify={() => void handleVerifyPhoneCode()}
        onSave={() => void handleSavePhone()}
      />
    </Shell>
  );
}

/* آیکون کوچک برای فیلد بیو (کنار textarea) */
function FiEditIcon() {
  return <FiEdit2 size={18} aria-hidden />;
}
