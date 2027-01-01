"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  HiOutlineUser,
  HiOutlineLockClosed,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineArrowLeft,
  HiOutlineArrowRight,
  HiOutlinePhone,
  HiOutlineCheckCircle,
} from "react-icons/hi2";

import Field from "./_components/Field";
import VerifyStage from "./_components/VerifyStage";

import {
  type Mode,
  type FieldName,
  type Status,
  type AuthResult,
  USERNAME_MAX_LENGTH,
  DISPLAY_NAME_MAX_LENGTH,
  PHONE_LENGTH,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  REVEAL_START_MS,
  REVEAL_STEP_MS,
  MIN_CHECK_MS,
  CHECK_START_MS,
  CHECK_STEP_MS,
  ERROR_RESET_MS,
  inputBaseClass,
  toEnglishDigits,
  toPersianDigits,
  wait,
  REGISTER_STEPS,
  LOGIN_FIELDS,
  STRENGTH_COLORS,
  STRENGTH_TEXT_COLORS,
  getPasswordStrength,
  validate,
  authenticate,
} from "./_lib/auth.utils";

export default function LoginPage() {
  const uid = useId();
  const router = useRouter();

  const [mode, setMode] = useState<Mode>("login");
  const [step, setStep] = useState(0);

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<string | null>(null);

  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {},
  );

  const alive = useRef(false);
  const pending = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    alive.current = true;

    return () => {
      alive.current = false;
      pending.current.forEach(clearTimeout);
      pending.current = [];
    };
  }, []);

  const isLogin = mode === "login";
  const lastStep = REGISTER_STEPS.length - 1;
  const isLastStep = step === lastStep;
  const currentStep = REGISTER_STEPS[step];
  const busy = status !== "idle";

  const errors = useMemo(
    () =>
      validate(mode, {
        displayName,
        username,
        phone,
        password,
        confirmPassword,
      }),
    [mode, displayName, username, phone, password, confirmPassword],
  );

  const visibleError = (name: FieldName) =>
    touched[name] ? errors[name] : undefined;

  const touch = (name: FieldName) =>
    setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }));

  const strength = getPasswordStrength(password);

  const passwordsMatch =
    !isLogin && confirmPassword.length > 0 && confirmPassword === password;

  const id = (name: FieldName) => `${uid}-${name}`;

  const describedBy = (name: FieldName, hasHint = false) => {
    if (visibleError(name)) return `${id(name)}-error`;
    if (hasHint) return `${id(name)}-hint`;
    return undefined;
  };

  const schedule = (callback: () => void, delay: number) => {
    const timer = setTimeout(() => {
      pending.current = pending.current.filter((item) => item !== timer);

      if (alive.current) callback();
    }, delay);

    pending.current.push(timer);
  };

  const runAuth = async () => {
    setStatus("checking");
    setFormError(null);

    const minMs = Math.max(
      MIN_CHECK_MS,
      REVEAL_START_MS + username.length * REVEAL_STEP_MS + 250,
    );

    let result: AuthResult;

    try {
      const [res] = await Promise.all([
        authenticate(mode, {
          displayName,
          username,
          phone,
          password,
        }),
        wait(minMs),
      ]);

      result = res;
    } catch {
      result = {
        ok: false,
        message: "مشکلی پیش آمد. دوباره تلاش کن.",
      };
    }

    if (!alive.current) return;

    if (result.ok) {
      setStatus("success");

      const redirectMs = CHECK_START_MS + username.length * CHECK_STEP_MS + 800;

      const authenticatedUsername = result.data?.username || username;

      schedule(
        () =>
          router.push(`/profile/${encodeURIComponent(authenticatedUsername)}`),
        redirectMs,
      );

      return;
    }

    setStatus("error");
    setFormError(result.message ?? "نام کاربری یا رمز عبور اشتباه است.");

    schedule(() => {
      setPassword("");
      setConfirmPassword("");

      setTouched((prev) => ({
        ...prev,
        password: false,
        confirmPassword: false,
      }));

      if (mode === "register") {
        setStep(0);
      }

      setStatus("idle");
    }, ERROR_RESET_MS);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (busy) return;

    setFormError(null);

    const fields = isLogin ? LOGIN_FIELDS : currentStep.fields;

    setTouched((prev) => {
      const next = { ...prev };

      fields.forEach((name) => {
        next[name] = true;
      });

      return next;
    });

    const firstInvalid = fields.find((name) => errors[name]);

    if (firstInvalid) {
      document.getElementById(id(firstInvalid))?.focus();
      return;
    }

    if (!isLogin && !isLastStep) {
      setStep((prev) => prev + 1);
      return;
    }

    await runAuth();
  };

  const goBack = () => {
    setFormError(null);
    setStep((prev) => Math.max(0, prev - 1));
  };

  const switchMode = (nextMode: Mode) => {
    if (nextMode === mode || busy) return;

    setMode(nextMode);
    setStep(0);
    setFormError(null);
    setTouched({});
    setDisplayName("");
    setPhone("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-navy-dark px-4 py-6">
      <style>{`
        .uc-roll {
          animation: uc-drop 75ms linear both;
        }

        .uc-land {
          animation: uc-drop 260ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        .uc-pop {
          animation: uc-pop 520ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        .uc-shake {
          animation: uc-shake 480ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }

        @keyframes uc-drop {
          from {
            transform: translateY(-70%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes uc-pop {
          0% {
            transform: scale(1);
          }
          45% {
            transform: scale(1.16);
          }
          100% {
            transform: scale(1);
          }
        }

        @keyframes uc-shake {
          10%, 90% {
            transform: translateX(-2px);
          }
          20%, 80% {
            transform: translateX(4px);
          }
          30%, 50%, 70% {
            transform: translateX(-7px);
          }
          40%, 60% {
            transform: translateX(7px);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .uc-roll,
          .uc-land,
          .uc-pop,
          .uc-shake {
            animation: none;
          }
        }
      `}</style>

      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-blue/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-sky/10 blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-sm animate-fade-in">
        <div className="rounded-3xl border border-border bg-white/[0.02] p-6 shadow-[0_25px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-7">
          {/* Brand */}
          <div className="mb-5 flex flex-col items-center gap-2.5">
            <div className="relative h-12 w-12 overflow-hidden rounded-2xl ring-1 ring-white/15 shadow-[0_10px_30px_rgba(23,105,255,0.15)]">
              <Image
                src="/logo.jpg"
                alt="Click University"
                fill
                className="object-cover"
                priority
              />
            </div>

            <div className="text-center">
              <h1 className="text-base font-bold text-foreground">
                Click University
              </h1>

              {isLogin && !busy && (
                <p className="mt-1 text-xs text-muted">
                  خوش برگشتی! وارد حسابت شو.
                </p>
              )}
            </div>
          </div>

          {busy ? (
            <VerifyStage
              key={status}
              text={username}
              status={status as Exclude<Status, "idle">}
              mode={mode}
              message={formError}
            />
          ) : (
            <>
              {/* Mode switch */}
              <div
                role="tablist"
                aria-label="ورود یا ثبت‌نام"
                className="relative mb-5 grid grid-cols-2 rounded-2xl border border-border bg-white/[0.03] p-1"
              >
                <span
                  aria-hidden
                  className={`
                    absolute inset-y-1 start-1 w-[calc(50%-4px)]
                    rounded-xl bg-blue shadow-[0_6px_20px_rgba(23,105,255,0.35)]
                    transition-transform duration-300
                    ease-[cubic-bezier(0.22,1,0.36,1)]
                    ${
                      isLogin
                        ? "translate-x-0"
                        : "ltr:translate-x-full rtl:-translate-x-full"
                    }
                  `}
                />

                <button
                  type="button"
                  role="tab"
                  aria-selected={isLogin}
                  onClick={() => switchMode("login")}
                  className={`
                    relative z-10 rounded-xl py-2.5 text-sm font-semibold
                    transition-colors duration-300
                    ${
                      isLogin
                        ? "text-white"
                        : "text-muted hover:text-foreground"
                    }
                  `}
                >
                  ورود
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={!isLogin}
                  onClick={() => switchMode("register")}
                  className={`
                    relative z-10 rounded-xl py-2.5 text-sm font-semibold
                    transition-colors duration-300
                    ${
                      !isLogin
                        ? "text-white"
                        : "text-muted hover:text-foreground"
                    }
                  `}
                >
                  ثبت‌نام
                </button>
              </div>

              {/* Registration progress */}
              {!isLogin && (
                <div className="mb-5 flex items-center gap-3">
                  <div
                    role="progressbar"
                    aria-valuemin={1}
                    aria-valuemax={REGISTER_STEPS.length}
                    aria-valuenow={step + 1}
                    aria-label="مراحل ثبت‌نام"
                    className="flex flex-1 items-center gap-1.5"
                  >
                    {REGISTER_STEPS.map((_, index) => (
                      <div
                        key={index}
                        className={`
                          h-1.5 flex-1 rounded-full
                          transition-colors duration-300
                          ${index <= step ? "bg-blue" : "bg-white/10"}
                        `}
                      />
                    ))}
                  </div>

                  <span className="shrink-0 text-[11px] tabular-nums text-muted">
                    {toPersianDigits(step + 1)} از{" "}
                    {toPersianDigits(REGISTER_STEPS.length)}
                  </span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div
                  key={`${mode}-${step}`}
                  className="animate-fade-in space-y-4"
                >
                  {/* Display name */}
                  {!isLogin && step === 0 && (
                    <Field
                      id={id("displayName")}
                      label="نام نمایشی"
                      icon={<HiOutlineUser className="h-4.5 w-4.5" />}
                      error={visibleError("displayName")}
                      hint="نامی که در حساب کاربری و محیط دانشگاه نمایش داده می‌شود."
                      trailing={
                        displayName.length > 0 ? (
                          <span
                            className={`
                              shrink-0 font-mono text-[10px] tabular-nums
                              ${
                                displayName.length === DISPLAY_NAME_MAX_LENGTH
                                  ? "text-sky"
                                  : "text-muted/60"
                              }
                            `}
                          >
                            {displayName.length}/{DISPLAY_NAME_MAX_LENGTH}
                          </span>
                        ) : null
                      }
                    >
                      <input
                        id={id("displayName")}
                        type="text"
                        dir="auto"
                        autoFocus
                        autoComplete="name"
                        maxLength={DISPLAY_NAME_MAX_LENGTH}
                        value={displayName}
                        onChange={(event) =>
                          setDisplayName(
                            event.target.value.replace(
                              /[^a-zA-Z0-9\u0621-\u063A\u0641-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC ]/g,
                              "",
                            ),
                          )
                        }
                        onBlur={() => touch("displayName")}
                        aria-invalid={!!visibleError("displayName")}
                        aria-describedby={describedBy("displayName", true)}
                        placeholder="مثلاً: علی رضایی "
                        className={`${inputBaseClass} text-right`}
                      />
                    </Field>
                  )}

                  {/* Username */}
                  {(isLogin || step === 1) && (
                    <Field
                      id={id("username")}
                      label="نام کاربری"
                      icon={<HiOutlineUser className="h-4.5 w-4.5" />}
                      error={visibleError("username")}
                      trailing={
                        !isLogin && username.length > 0 ? (
                          <span
                            className={`
                              shrink-0 font-mono text-[10px] tabular-nums
                              ${
                                username.length === USERNAME_MAX_LENGTH
                                  ? "text-sky"
                                  : "text-muted/60"
                              }
                            `}
                          >
                            {username.length}/{USERNAME_MAX_LENGTH}
                          </span>
                        ) : null
                      }
                    >
                      <input
                        id={id("username")}
                        type="text"
                        dir="ltr"
                        autoFocus={!isLogin}
                        autoComplete="username"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        enterKeyHint="next"
                        maxLength={USERNAME_MAX_LENGTH}
                        value={username}
                        onChange={(event) =>
                          setUsername(
                            event.target.value.replace(/[^a-zA-Z0-9_]/g, ""),
                          )
                        }
                        onBlur={() => touch("username")}
                        aria-invalid={!!visibleError("username")}
                        aria-describedby={describedBy("username")}
                        placeholder={
                          isLogin ? "نام کاربری‌ات" : " ali2030 :مثلاً"
                        }
                        className={`${inputBaseClass} text-left placeholder:text-right`}
                      />
                    </Field>
                  )}

                  {/* Phone */}
                  {!isLogin && step === 2 && (
                    <Field
                      id={id("phone")}
                      label="شماره موبایل"
                      icon={<HiOutlinePhone className="h-4.5 w-4.5" />}
                      error={visibleError("phone")}
                      hint={
                        <>
                          شماره باید فعال باشد تا در صورت فراموشی رمز عبور،
                          بتوانی حسابت را بازیابی کنی.
                        </>
                      }
                      trailing={
                        phone.length > 0 ? (
                          <span
                            className={`
                              shrink-0 font-mono text-[10px] tabular-nums
                              ${
                                phone.length === PHONE_LENGTH
                                  ? "text-sky"
                                  : "text-muted/60"
                              }
                            `}
                          >
                            {phone.length}/{PHONE_LENGTH}
                          </span>
                        ) : null
                      }
                    >
                      <input
                        id={id("phone")}
                        type="tel"
                        dir="ltr"
                        autoFocus
                        inputMode="numeric"
                        autoComplete="tel"
                        enterKeyHint="next"
                        maxLength={PHONE_LENGTH}
                        value={phone}
                        onChange={(event) =>
                          setPhone(
                            event.target.value
                              .replace(/[^0-9]/g, "")
                              .slice(0, PHONE_LENGTH),
                          )
                        }
                        onBlur={() => touch("phone")}
                        aria-invalid={!!visibleError("phone")}
                        aria-describedby={describedBy("phone", true)}
                        placeholder="مثلاً 09123456789"
                        className={`${inputBaseClass} text-left placeholder:text-right`}
                      />
                    </Field>
                  )}

                  {/* Password */}
                  {(isLogin || step === 3) && (
                    <>
                      <Field
                        id={id("password")}
                        label="رمز عبور"
                        icon={<HiOutlineLockClosed className="h-4.5 w-4.5" />}
                        error={visibleError("password")}
                        hint={
                          !isLogin ? (
                            <>
                              رمز عبور باید بین{" "}
                              {toPersianDigits(PASSWORD_MIN_LENGTH)} تا{" "}
                              {toPersianDigits(PASSWORD_MAX_LENGTH)} کاراکتر
                              باشد و شامل حداقل یک حرف کوچک، یک حرف بزرگ
                              انگلیسی، یک عدد و یک نماد باشد.
                            </>
                          ) : undefined
                        }
                        trailing={
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="shrink-0 text-muted transition-colors duration-200 hover:text-foreground"
                            aria-label={
                              showPassword ? "پنهان کردن رمز" : "نمایش رمز"
                            }
                          >
                            {showPassword ? (
                              <HiOutlineEyeSlash className="h-4.5 w-4.5" />
                            ) : (
                              <HiOutlineEye className="h-4.5 w-4.5" />
                            )}
                          </button>
                        }
                      >
                        <input
                          id={id("password")}
                          type={showPassword ? "text" : "password"}
                          dir="ltr"
                          autoFocus={!isLogin}
                          autoComplete={
                            isLogin ? "current-password" : "new-password"
                          }
                          enterKeyHint={isLogin ? "done" : "next"}
                          maxLength={isLogin ? undefined : PASSWORD_MAX_LENGTH}
                          value={password}
                          onChange={(event) =>
                            setPassword(
                              (isLogin
                                ? event.target.value
                                : event.target.value.slice(
                                    0,
                                    PASSWORD_MAX_LENGTH,
                                  )
                              ).replace(/[^\x20-\x7E]/g, ""),
                            )
                          }
                          onBlur={() => touch("password")}
                          aria-invalid={!!visibleError("password")}
                          aria-describedby={describedBy("password", !isLogin)}
                          placeholder={
                            isLogin ? "رمز عبورت" : " Abc@123 :مثلاً"
                          }
                          className={`${inputBaseClass} text-left placeholder:text-right`}
                        />
                      </Field>

                      {/* Password strength */}
                      {!isLogin && password.length > 0 && (
                        <div className="-mt-1 flex items-center gap-3">
                          <div
                            aria-hidden
                            className="h-1 flex-1 overflow-hidden rounded-full bg-white/10"
                          >
                            <div
                              className={`
                                h-full rounded-full
                                transition-[width,background-color] duration-300
                                ${STRENGTH_COLORS[strength.score]}
                              `}
                              style={{
                                width: `${(strength.score / 4) * 100}%`,
                              }}
                            />
                          </div>

                          <span
                            className={`
                              w-9 shrink-0 text-[11px]
                              transition-colors duration-300
                              ${STRENGTH_TEXT_COLORS[strength.score]}
                            `}
                          >
                            {strength.label}
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Confirm password */}
                  {!isLogin && step === 3 && (
                    <Field
                      id={id("confirmPassword")}
                      label="تکرار رمز عبور"
                      icon={<HiOutlineLockClosed className="h-4.5 w-4.5" />}
                      error={visibleError("confirmPassword")}
                      trailing={
                        <div className="flex shrink-0 items-center gap-2">
                          {passwordsMatch && (
                            <HiOutlineCheckCircle className="h-4.5 w-4.5 text-emerald-400" />
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword((prev) => !prev)
                            }
                            className="text-muted transition-colors duration-200 hover:text-foreground"
                            aria-label={
                              showConfirmPassword
                                ? "پنهان کردن تکرار رمز عبور"
                                : "نمایش تکرار رمز عبور"
                            }
                          >
                            {showConfirmPassword ? (
                              <HiOutlineEyeSlash className="h-4.5 w-4.5" />
                            ) : (
                              <HiOutlineEye className="h-4.5 w-4.5" />
                            )}
                          </button>
                        </div>
                      }
                    >
                      <input
                        id={id("confirmPassword")}
                        type={showConfirmPassword ? "text" : "password"}
                        dir="ltr"
                        autoComplete="new-password"
                        enterKeyHint="done"
                        maxLength={PASSWORD_MAX_LENGTH}
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(
                            event.target.value
                              .replace(/[^\x20-\x7E]/g, "")
                              .slice(0, PASSWORD_MAX_LENGTH),
                          )
                        }
                        onBlur={() => touch("confirmPassword")}
                        aria-invalid={!!visibleError("confirmPassword")}
                        aria-describedby={describedBy("confirmPassword")}
                        placeholder="رمز عبور را دوباره وارد کن"
                        className={`${inputBaseClass} text-left placeholder:text-right`}
                      />
                    </Field>
                  )}
                </div>

                {/* Forgot password */}
                {isLogin && (
                  <p className="text-xs leading-6 text-muted">
                    رمزت رو فراموش کردی؟{" "}
                    <Link
                      href="/support"
                      className="inline-block font-semibold text-sky transition-colors duration-200 hover:text-blue"
                    >
                      پشتیبانی
                    </Link>
                  </p>
                )}

                {/* Error message */}
                {formError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-500/10 px-3 py-2 text-center text-xs text-red-400"
                  >
                    {formError}
                  </p>
                )}

                {/* Actions */}
                <div className="mt-2 flex items-center gap-2.5">
                  {!isLogin && step > 0 && (
                    <button
                      type="button"
                      onClick={goBack}
                      aria-label="مرحله قبل"
                      className="
                        flex h-[46px] w-[46px] shrink-0 items-center justify-center
                        rounded-xl border border-border bg-white/[0.03]
                        text-muted transition-colors duration-200
                        hover:bg-white/[0.06] hover:text-foreground
                      "
                    >
                      <HiOutlineArrowRight className="h-4.5 w-4.5" />
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="
                      group relative flex w-full flex-1 items-center justify-center gap-2
                      overflow-hidden rounded-xl bg-blue py-3
                      text-sm font-semibold text-white
                      shadow-[0_10px_30px_rgba(23,105,255,0.3)]
                      transition-all duration-300
                      hover:bg-blue/90
                      hover:shadow-[0_15px_40px_rgba(23,105,255,0.4)]
                      disabled:cursor-not-allowed disabled:opacity-60
                    "
                  >
                    {isLogin ? "ورود" : isLastStep ? "ساخت حساب" : "بعدی"}

                    <HiOutlineArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                  </button>
                </div>
              </form>

              {/* Switch mode */}
              <p className="mt-5 text-center text-xs text-muted">
                {isLogin ? "هنوز حساب نساختی؟" : "قبلاً ثبت‌نام کردی؟"}{" "}
                <button
                  type="button"
                  onClick={() => switchMode(isLogin ? "register" : "login")}
                  className="font-semibold text-sky transition-colors duration-200 hover:text-blue"
                >
                  {isLogin ? "ثبت‌نام کن" : "وارد شو"}
                </button>
              </p>
            </>
          )}
        </div>

        {/* Back to home */}
        <div className="mt-4 text-center">
          <Link
            href="/"
            className="text-xs text-muted transition-colors duration-200 hover:text-foreground"
          >
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    </div>
  );
}
