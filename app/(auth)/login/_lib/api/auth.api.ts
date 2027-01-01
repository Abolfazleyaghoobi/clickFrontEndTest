const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3100/api";

// Register request
export type RegisterPayload = {
  username: string;
  display_name: string;
  phone: string;
  password: string;
};

// Login request
export type LoginPayload = {
  username: string;
  password: string;
};

// Registered user response
export type RegisterResponseData = {
  id: string;
  username: string;
  phone: string;
  role: string;
  status: string;
  level: number;
  xp: number;
  xp_to_next_level: number;
  step_balance: number;
  profile: {
    display_name: string;
    bio: string | null;
    avatar_url: string | null;
    banner_url: string | null;
  };
};

// API result
export type ApiResult = {
  ok: boolean;
  message?: string;
  data?: RegisterResponseData;
};

type ApiResponse = {
  success?: boolean;
  message?: string;
  data?: RegisterResponseData;
  error?: string;
  body?: {
    code?: string;
    errors?: Array<{
      field?: string;
      message?: string;
    }>;
  };
};

// Error messages
function getErrorMessage(data: ApiResponse): string {
  if (data.body?.code === "DUPLICATE_ENTRY") {
    return "این نام کاربری یا شماره موبایل قبلاً ثبت شده است.";
  }

  if (data.message === "Username not found") {
    return "نام کاربری یافت نشد.";
  }

  if (data.message === "Invalid password") {
    return "رمز عبور اشتباه است.";
  }

  const validationError = data.body?.errors?.[0];

  if (validationError?.field === "display_name") {
    return "نام نمایشی واردشده معتبر نیست.";
  }

  if (validationError?.field === "username") {
    if (validationError.message?.includes("<=12")) {
      return "نام کاربری نباید بیشتر از ۱۲ کاراکتر باشد.";
    }

    return "نام کاربری واردشده معتبر نیست.";
  }

  if (validationError?.field === "phone") {
    return "شماره موبایل واردشده معتبر نیست.";
  }

  if (validationError?.field === "password") {
    return "رمز عبور شرایط لازم را ندارد.";
  }

  return data.message || data.error || "عملیات انجام نشد. دوباره تلاش کن.";
}

// Shared authentication request
async function sendAuthRequest(
  endpoint: "register" | "login",
  data: RegisterPayload | LoginPayload,
): Promise<ApiResult> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify(data),
    });

    const result: ApiResponse = await response.json().catch(() => ({}));

    if (!response.ok || result.success !== true) {
      if (endpoint === "login" && response.status === 401) {
        return {
          ok: false,
          message: "نام کاربری یا رمز عبور اشتباه است.",
        };
      }

      return {
        ok: false,
        message: getErrorMessage(result),
      };
    }

    return {
      ok: true,
      message:
        result.message ||
        (endpoint === "login"
          ? "ورود با موفقیت انجام شد."
          : "ثبت‌نام با موفقیت انجام شد."),
      data: result.data,
    };
  } catch {
    return {
      ok: false,
      message: "ارتباط با سرور برقرار نشد. اتصال و وضعیت بک‌اند را بررسی کن.",
    };
  }
}

// Register
export async function registerUser(data: RegisterPayload): Promise<ApiResult> {
  return sendAuthRequest("register", data);
}

// Login
export async function loginUser(data: LoginPayload): Promise<ApiResult> {
  return sendAuthRequest("login", data);
}
