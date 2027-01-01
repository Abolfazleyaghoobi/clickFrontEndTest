"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Smartphone,
  User,
  UserPlus,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Types & constants                                                   */
/* ------------------------------------------------------------------ */

export type NewUserInput = {
  username: string;
  phone: string; // همیشه به فرمت 09xxxxxxxxx
  password: string;
};

type Props = {
  onClose: () => void;
  /** اگر خطا بدهد (throw)، پیام آن داخل پاپ‌آپ نشان داده می‌شود */
  onSubmit: (data: NewUserInput) => Promise<void> | void;
};

type FieldName = "username" | "phone" | "password" | "confirmPassword";
type Values = Record<FieldName, string>;

/**
 * required → فقط بعد از زدن دکمه‌ی افزودن نمایش داده می‌شود
 * invalid  → بعد از ترک فیلد (blur) یا بعد از زدن دکمه نمایش داده می‌شود
 */
type FieldError = { kind: "required" | "invalid"; message: string };
type Errors = Partial<Record<FieldName, FieldError>>;

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 12;
const PHONE_LENGTH = 11;
const PASSWORD_MIN_LENGTH = 8;

const FIELD_ORDER: FieldName[] = [
  "username",
  "phone",
  "password",
  "confirmPassword",
];

const inputBaseClass = `
  w-full min-w-0 bg-transparent
  text-sm text-white placeholder:text-blue-100/25
  outline-none
  [color-scheme:dark]
  [&:-webkit-autofill]:[-webkit-text-fill-color:white]
  [&:-webkit-autofill]:[transition:background-color_9999s_ease-in-out_0s]
`;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const toEnglishDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

/** ورودی کاربر → فقط رقم‌های انگلیسی (با پشتیبانی از +98 و 0098) */
const sanitizePhone = (value: string) => {
  let phone = toEnglishDigits(value).replace(/[\s\-()]/g, "");

  if (phone.startsWith("+98")) phone = "0" + phone.slice(3);
  else if (phone.startsWith("0098")) phone = "0" + phone.slice(4);
  else if (phone.startsWith("98") && phone.length === 12)
    phone = "0" + phone.slice(2);

  return phone.replace(/\D/g, "").slice(0, PHONE_LENGTH);
};

function validate(values: Values): Errors {
  const errors: Errors = {};
  const username = values.username.trim();

  // Username
  if (!username) {
    errors.username = { kind: "required", message: "نام کاربری را وارد کنید." };
  } else if (
    !new RegExp(
      `^[a-zA-Z0-9_]{${USERNAME_MIN_LENGTH},${USERNAME_MAX_LENGTH}}$`,
    ).test(username)
  ) {
    errors.username = {
      kind: "invalid",
      message: `نام کاربری باید ${USERNAME_MIN_LENGTH} تا ${USERNAME_MAX_LENGTH} کاراکتر و فقط شامل حروف انگلیسی، عدد و _ باشد.`,
    };
  }

  // Phone
  if (!values.phone) {
    errors.phone = { kind: "required", message: "شماره موبایل را وارد کنید." };
  } else if (!/^09\d{9}$/.test(values.phone)) {
    errors.phone = {
      kind: "invalid",
      message: "شماره موبایل باید با 09 شروع شود و ۱۱ رقم باشد.",
    };
  }

  // Password
  if (!values.password) {
    errors.password = { kind: "required", message: "رمز عبور را وارد کنید." };
  } else if (values.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = {
      kind: "invalid",
      message: `رمز عبور باید حداقل ${PASSWORD_MIN_LENGTH} کاراکتر باشد.`,
    };
  }

  // Confirm password
  if (!values.confirmPassword) {
    errors.confirmPassword = {
      kind: "required",
      message: "تکرار رمز عبور را وارد کنید.",
    };
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = {
      kind: "invalid",
      message: "تکرار رمز عبور با رمز عبور یکسان نیست.",
    };
  }

  return errors;
}

function passwordStrength(password: string) {
  let score = 0;
  if (password.length >= PASSWORD_MIN_LENGTH) score++;
  if (/[a-zA-Z]/.test(password) && /\d/.test(password)) score++;
  if (/[A-Z]/.test(password) || /[^a-zA-Z0-9]/.test(password)) score++;
  return score; // 0..3
}

const STRENGTH = [
  { label: "ضعیف", color: "bg-red-400" },
  { label: "ضعیف", color: "bg-red-400" },
  { label: "متوسط", color: "bg-amber-400" },
  { label: "قوی", color: "bg-emerald-400" },
];

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

export default function AddUserModal({ onClose, onSubmit }: Props) {
  const [values, setValues] = useState<Values>({
    username: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {},
  );
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [shown, setShown] = useState(false);

  const errors = validate(values);
  const isEmpty = Object.values(values).every((v) => !v);
  const strength = passwordStrength(values.password);

  // انیمیشن ورود + فوکوس + قفل اسکرول
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    const focusTimer = setTimeout(
      () => document.getElementById("au-username")?.focus(),
      180,
    );
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // بستن با Esc
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loading) onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [loading, onClose]);

  // خطای «الزامی» فقط بعد از ارسال؛ خطای «نادرست» بعد از ترک فیلد یا ارسال
  const visibleError = (field: FieldName) => {
    const error = errors[field];
    if (!error) return undefined;
    if (submitted) return error.message;
    if (touched[field] && error.kind === "invalid") return error.message;
    return undefined;
  };

  const setValue = (field: FieldName, value: string) => {
    setFormError(null);
    setValues((current) => ({ ...current, [field]: value }));
  };

  const fieldProps = (field: FieldName) => ({
    id: `au-${field}`,
    "aria-invalid": Boolean(visibleError(field)),
    "aria-describedby": visibleError(field) ? `au-${field}-error` : undefined,
    onBlur: () => setTouched((current) => ({ ...current, [field]: true })),
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    setSubmitted(true);
    setFormError(null);

    // فوکوس روی اولین فیلد نادرست
    const firstInvalid = FIELD_ORDER.find((field) => errors[field]);
    if (firstInvalid) {
      document.getElementById(`au-${firstInvalid}`)?.focus();
      return;
    }

    try {
      setLoading(true);

      await onSubmit({
        username: values.username.trim(),
        phone: values.phone,
        password: values.password,
      });

      onClose();
    } catch (error) {
      setFormError(
        error instanceof Error && error.message
          ? error.message
          : "ساخت کاربر انجام نشد. دوباره تلاش کنید.",
      );
      setLoading(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4">
      {/* Backdrop */}
      <div
        onClick={() => {
          // فقط وقتی چیزی تایپ نشده با کلیک بیرون بسته می‌شود
          if (isEmpty && !loading) onClose();
        }}
        className={`fixed inset-0 bg-[#020817]/70 backdrop-blur-sm transition-opacity duration-300 ${
          shown ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-user-title"
        className={`relative my-auto w-full max-w-md overflow-hidden rounded-[28px] border border-blue-400/[0.16] bg-gradient-to-br from-blue-500/[0.18] via-[#0b1a33] to-[#08111f] shadow-[0_30px_100px_rgba(2,8,23,0.8)] transition-all duration-300 ${
          shown
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-3 scale-95 opacity-0"
        }`}
      >
        <div className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-blue-500/25 blur-3xl" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-300/50 to-transparent" />

        {/* Header */}
        <div className="relative flex items-start justify-between gap-4 px-6 pt-6">
          <div className="flex items-center gap-3.5">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/40 to-cyan-400/20 text-blue-100 ring-1 ring-blue-300/20">
              <UserPlus size={20} />
            </div>

            <div>
              <h2
                id="add-user-title"
                className="text-base font-bold text-white"
              >
                افزودن کاربر جدید
              </h2>

              <p className="mt-1 text-[11px] text-blue-100/45">
                اطلاعات ورود کاربر را وارد کنید.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="بستن"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-blue-100/40 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-40"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="relative p-6">
          <div className="space-y-4">
            {/* Username */}
            <Field
              id="au-username"
              label="نام کاربری"
              icon={<User size={17} />}
              error={visibleError("username")}
              trailing={
                <Counter
                  current={values.username.length}
                  max={USERNAME_MAX_LENGTH}
                />
              }
            >
              <input
                {...fieldProps("username")}
                type="text"
                dir="ltr"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={USERNAME_MAX_LENGTH}
                value={values.username}
                onChange={(e) => setValue("username", e.target.value)}
                placeholder="مثلاً: ali2030"
                className={`${inputBaseClass} text-left`}
              />
            </Field>

            {/* Phone */}
            <Field
              id="au-phone"
              label="شماره موبایل"
              icon={<Smartphone size={17} />}
              error={visibleError("phone")}
              trailing={
                <Counter current={values.phone.length} max={PHONE_LENGTH} />
              }
            >
              <input
                {...fieldProps("phone")}
                type="tel"
                inputMode="numeric"
                dir="ltr"
                autoComplete="off"
                maxLength={PHONE_LENGTH + 4}
                value={values.phone}
                onChange={(e) =>
                  setValue("phone", sanitizePhone(e.target.value))
                }
                placeholder="مثلاً: 09123456789"
                className={`${inputBaseClass} text-left`}
              />
            </Field>

            {/* Password */}
            <Field
              id="au-password"
              label="رمز عبور"
              icon={<Lock size={17} />}
              error={visibleError("password")}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={
                    showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"
                  }
                  className="shrink-0 text-blue-100/40 transition hover:text-white"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              }
            >
              <input
                {...fieldProps("password")}
                type={showPassword ? "text" : "password"}
                dir="ltr"
                autoComplete="new-password"
                value={values.password}
                onChange={(e) => setValue("password", e.target.value)}
                placeholder={`حداقل ${PASSWORD_MIN_LENGTH} کاراکتر`}
                className={`${inputBaseClass} text-left`}
              />
            </Field>

            {/* Password strength */}
            {values.password && (
              <div className="-mt-2 flex items-center gap-3">
                <div className="flex flex-1 gap-1">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        i < strength
                          ? STRENGTH[strength].color
                          : "bg-white/[0.08]"
                      }`}
                    />
                  ))}
                </div>

                <span className="text-[10px] text-blue-100/45">
                  {STRENGTH[strength].label}
                </span>
              </div>
            )}

            {/* Confirm password */}
            <Field
              id="au-confirmPassword"
              label="تکرار رمز عبور"
              icon={<Lock size={17} />}
              error={visibleError("confirmPassword")}
            >
              <input
                {...fieldProps("confirmPassword")}
                type={showPassword ? "text" : "password"}
                dir="ltr"
                autoComplete="new-password"
                value={values.confirmPassword}
                onChange={(e) => setValue("confirmPassword", e.target.value)}
                placeholder="رمز عبور را دوباره وارد کنید"
                className={`${inputBaseClass} text-left`}
              />
            </Field>
          </div>

          {/* Server / form-level error */}
          {formError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-400/20 bg-red-400/[0.07] p-3 text-xs leading-5 text-red-300"
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              {formError}
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="h-11 rounded-xl border border-blue-300/[0.12] px-5 text-xs text-blue-100/60 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
            >
              انصراف
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-xs font-semibold text-white shadow-[0_8px_30px_rgba(37,99,235,0.35)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  در حال ساخت...
                </>
              ) : (
                <>
                  <UserPlus size={15} />
                  افزودن کاربر
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/* Sub-parts                                                           */
/* ------------------------------------------------------------------ */

function Counter({ current, max }: { current: number; max: number }) {
  return (
    <span
      className={`shrink-0 font-mono text-[10px] tabular-nums ${
        current === max ? "text-blue-300" : "text-blue-100/30"
      }`}
    >
      {current}/{max}
    </span>
  );
}

function Field({
  id,
  label,
  icon,
  error,
  trailing,
  children,
}: {
  id: string;
  label: string;
  icon: ReactNode;
  error?: string;
  trailing?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium text-blue-100/60"
      >
        {label}
      </label>

      <div
        className={`group flex items-center gap-2.5 rounded-xl border px-3.5 py-3 transition-colors duration-200 ${
          error
            ? "border-red-400/50 bg-red-500/[0.05]"
            : "border-blue-300/[0.12] bg-blue-950/30 focus-within:border-blue-400/45 focus-within:bg-blue-950/50 focus-within:ring-4 focus-within:ring-blue-500/10"
        }`}
      >
        <span
          className={`shrink-0 transition-colors duration-200 ${
            error
              ? "text-red-400"
              : "text-blue-100/35 group-focus-within:text-blue-300"
          }`}
        >
          {icon}
        </span>

        {children}

        {trailing}
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-5 text-red-400"
        >
          <AlertCircle size={13} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
