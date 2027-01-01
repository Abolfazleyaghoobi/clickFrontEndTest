import { registerUser, loginUser } from "./api/auth.api";

// Types
export type Mode = "login" | "register";

export type FieldName =
  | "displayName"
  | "username"
  | "phone"
  | "password"
  | "confirmPassword";

export type Errors = Partial<Record<FieldName, string>>;

export type Status = "idle" | "checking" | "success" | "error";

export type AuthResult = {
  ok: boolean;
  message?: string;
  data?: {
    id: string;
    username: string;
  };
};

// Validation constants
export const DISPLAY_NAME_MAX_LENGTH = 15;

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 12;
export const PHONE_LENGTH = 11;

export const PASSWORD_MIN_LENGTH = 6;
export const PASSWORD_MAX_LENGTH = 15;

// Display name validation
export const DISPLAY_NAME_REGEX =
  /^[a-zA-Z0-9\u0621-\u063A\u0641-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC ]+$/;

// Password must contain lowercase, uppercase, number and symbol
export const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{6,15}$/;

// Password symbols
const PASSWORD_SYMBOL_REGEX = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;

// Animation constants
export const REVEAL_START_MS = 300;
export const REVEAL_STEP_MS = 90;
export const MIN_CHECK_MS = 1300;
export const CHECK_START_MS = 550;
export const CHECK_STEP_MS = 60;
export const ERROR_RESET_MS = 1500;

// Random characters
const SCRAMBLE_POOL = "abcdefghijkmnpqrstuvwxyz23456789";

export const randomChar = () =>
  SCRAMBLE_POOL[Math.floor(Math.random() * SCRAMBLE_POOL.length)];

// Input styles
export const inputBaseClass = `
  w-full min-w-0 bg-transparent
  text-sm text-foreground placeholder:text-muted/60
  outline-none
  [color-scheme:dark]
  [&:-webkit-autofill]:[-webkit-text-fill-color:var(--foreground)]
  [&:-webkit-autofill]:[transition:background-color_9999s_ease-in-out_0s]
`;

// Digit conversion
export const toEnglishDigits = (value: string) =>
  String(value ?? "")
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

export const toPersianDigits = (value: number | string) =>
  String(value ?? "").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

// Async helper
export const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

// Registration steps
export const REGISTER_STEPS: { fields: FieldName[] }[] = [
  { fields: ["displayName"] },
  { fields: ["username"] },
  { fields: ["phone"] },
  { fields: ["password", "confirmPassword"] },
];

// Login fields
export const LOGIN_FIELDS: FieldName[] = ["username", "password"];

// Password strength colors
export const STRENGTH_COLORS = [
  "",
  "bg-red-400",
  "bg-amber-400",
  "bg-sky",
  "bg-emerald-400",
];

export const STRENGTH_TEXT_COLORS = [
  "",
  "text-red-400",
  "text-amber-400",
  "text-sky",
  "text-emerald-400",
];

// Password strength
export function getPasswordStrength(password: string) {
  if (!password) {
    return { score: 0, label: "" };
  }

  const checks = [
    password.length >= PASSWORD_MIN_LENGTH &&
      password.length <= PASSWORD_MAX_LENGTH,

    /[a-z]/.test(password) && /[A-Z]/.test(password),

    /\d/.test(password),

    PASSWORD_SYMBOL_REGEX.test(password),
  ];

  const score = checks.filter(Boolean).length;

  const labels = ["", "ضعیف", "متوسط", "خوب", "قوی"];

  return {
    score,
    label: labels[score],
  };
}

// Password validation
export function validatePassword(password: string): string | undefined {
  if (!password) {
    return "رمز عبور را وارد کن.";
  }

  if (password.length < PASSWORD_MIN_LENGTH) {
    return `رمز عبور باید حداقل ${toPersianDigits(PASSWORD_MIN_LENGTH)} کاراکتر باشد.`;
  }

  if (password.length > PASSWORD_MAX_LENGTH) {
    return `رمز عبور نباید بیشتر از ${toPersianDigits(PASSWORD_MAX_LENGTH)} کاراکتر باشد.`;
  }

  if (!/[a-z]/.test(password)) {
    return "رمز عبور باید حداقل یک حرف کوچک انگلیسی داشته باشد.";
  }

  if (!/[A-Z]/.test(password)) {
    return "رمز عبور باید حداقل یک حرف بزرگ انگلیسی داشته باشد.";
  }

  if (!/\d/.test(password)) {
    return "رمز عبور باید حداقل یک عدد داشته باشد.";
  }

  if (!PASSWORD_SYMBOL_REGEX.test(password)) {
    return "رمز عبور باید حداقل یک نماد داشته باشد.";
  }

  if (!PASSWORD_REGEX.test(password)) {
    return "رمز عبور شرایط لازم را ندارد.";
  }

  return undefined;
}

// Form validation
export function validate(
  mode: Mode,
  values: Record<FieldName, string>,
): Errors {
  const errors: Errors = {};
  const isLogin = mode === "login";

  // Display name
  if (!isLogin) {
    const normalizedDisplayName = values.displayName.trim();

    if (!normalizedDisplayName) {
      errors.displayName = "نام نمایشی را وارد کن.";
    } else if (normalizedDisplayName.length > DISPLAY_NAME_MAX_LENGTH) {
      errors.displayName = `نام نمایشی نباید بیشتر از ${toPersianDigits(DISPLAY_NAME_MAX_LENGTH)} کاراکتر باشد.`;
    } else if (!DISPLAY_NAME_REGEX.test(normalizedDisplayName)) {
      errors.displayName =
        "نام نمایشی فقط می‌تواند شامل حروف فارسی، انگلیسی، اعداد انگلیسی و فاصله باشد.";
    }
  }

  // Username
  if (!values.username.trim()) {
    errors.username = "نام کاربری را وارد کن.";
  } else if (!isLogin) {
    if (values.username.length < USERNAME_MIN_LENGTH) {
      errors.username = `نام کاربری باید حداقل ${toPersianDigits(USERNAME_MIN_LENGTH)} کاراکتر باشد.`;
    } else if (values.username.length > USERNAME_MAX_LENGTH) {
      errors.username = `نام کاربری نباید بیشتر از ${toPersianDigits(USERNAME_MAX_LENGTH)} کاراکتر باشد.`;
    } else if (!/^[a-zA-Z0-9_]+$/.test(values.username)) {
      errors.username =
        "فقط حروف انگلیسی، عدد و _ مجاز است (کیبوردت را انگلیسی کن).";
    }
  }

  // Phone
  if (!isLogin) {
    const normalizedPhone = toEnglishDigits(values.phone);

    if (!normalizedPhone) {
      errors.phone = "شماره موبایل را وارد کن.";
    } else if (!/^09\d{9}$/.test(normalizedPhone)) {
      errors.phone = "شماره باید با ۰۹ شروع شود و ۱۱ رقم باشد.";
    }
  }

  // Password
  if (isLogin) {
    if (!values.password) {
      errors.password = "رمز عبور را وارد کن.";
    }
  } else {
    const passwordError = validatePassword(values.password);

    if (passwordError) {
      errors.password = passwordError;
    }
  }

  // Confirm password
  if (!isLogin) {
    if (!values.confirmPassword) {
      errors.confirmPassword = "رمز عبور را دوباره وارد کن.";
    } else if (values.confirmPassword.length > PASSWORD_MAX_LENGTH) {
      errors.confirmPassword = `تکرار رمز عبور نباید بیشتر از ${toPersianDigits(PASSWORD_MAX_LENGTH)} کاراکتر باشد.`;
    } else if (values.confirmPassword !== values.password) {
      errors.confirmPassword = "رمز عبور و تکرار آن یکسان نیستند.";
    }
  }

  return errors;
}

// Authentication
export async function authenticate(
  mode: Mode,
  values: {
    displayName: string;
    username: string;
    phone: string;
    password: string;
  },
): Promise<AuthResult> {
  if (mode === "register") {
    return registerUser({
      display_name: values.displayName.trim(),
      username: values.username.trim(),
      phone: toEnglishDigits(values.phone),
      password: values.password,
    });
  }

  return loginUser({
    username: values.username.trim(),
    password: values.password,
  });
}
