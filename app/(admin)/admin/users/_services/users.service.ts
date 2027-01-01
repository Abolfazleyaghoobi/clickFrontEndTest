import type { BanDetails, BanRecord, User } from "../_types/user.types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100/api"
).replace(/\/+$/, "");

/** آدرس سرور بدون /api؛ برای فایل‌های /upload */
export const SERVER_ORIGIN = API_BASE_URL.replace(/\/api$/, "");

interface ApiEnvelope<T> {
  success?: boolean;
  status?: string;
  message?: string | { message?: string };
  error?: string | { message?: string };
  data?: T;
  result?: T;
}

/** ترجمهٔ خطاهای انگلیسی بک‌اند. خطای ناشناخته بدون تغییر نمایش داده می‌شود. */
const ERROR_TRANSLATIONS: [RegExp, string][] = [
  [/already (been )?banned|user is banned/i, "این کاربر قبلاً مسدود شده است."],
  [/not banned|is not ban/i, "این کاربر مسدود نیست."],
  [/user not found/i, "کاربر پیدا نشد."],
  [/ban.*not found|not found.*ban/i, "اطلاعات مسدودیت پیدا نشد."],
  [/cannot ban|can't ban|admin/i, "امکان انجام این عملیات روی این کاربر وجود ندارد."],
  [/unauthori[sz]ed|unauthenticated/i, "نشست شما منقضی شده است. دوباره وارد شوید."],
  [/forbidden|permission/i, "اجازهٔ انجام این عملیات را ندارید."],
  [
    /failed to fetch|networkerror|network request failed|load failed/i,
    "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید.",
  ],
];

function translateError(message: string): string {
  for (const [pattern, text] of ERROR_TRANSLATIONS) {
    if (pattern.test(message)) return text;
  }
  return message;
}

function readMessage(value: unknown): string | null {
  if (typeof value === "string" && value) return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  if (value && typeof value === "object" && "message" in value) {
    const inner = (value as { message?: unknown }).message;
    if (typeof inner === "string" && inner) return inner;
  }
  return null;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiEnvelope<T>> {
  let response: Response;

  try {
    response = await fetch(`/api/backend${endpoint}`, {
      ...options,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new Error(
      translateError(err instanceof Error ? err.message : "Failed to fetch"),
    );
  }

  const result = (await response
    .json()
    .catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || result?.success === false || result?.status === "error") {
    const raw =
      readMessage(result?.message) ??
      readMessage(result?.error) ??
      `درخواست با خطای ${response.status} مواجه شد.`;

    throw new Error(translateError(raw));
  }

  return result ?? {};
}

/** دریافت تمام کاربران: GET /profile/show (پاسخ در data) */
export async function fetchUsers(signal?: AbortSignal): Promise<User[]> {
  const result = await request<User[]>("/profile/show", {
    method: "GET",
    signal,
  });
  return Array.isArray(result.data) ? result.data : [];
}

/** لیست کاربران بن‌شده: GET /bans/banned-users (پاسخ در result) */
export async function fetchBannedUsers(
  signal?: AbortSignal,
): Promise<BanRecord[]> {
  const result = await request<BanRecord[]>("/bans/banned-users", {
    method: "GET",
    signal,
  });
  return Array.isArray(result.result) ? result.result : [];
}

/** بن کردن کاربر: POST /bans/ban */
export async function banUser(payload: {
  userId: string;
  message: string;
}): Promise<void> {
  await request("/bans/ban", {
    method: "POST",
    body: JSON.stringify({
      userId: String(payload.userId),
      message: payload.message.trim(),
    }),
  });
}

/** خارج کردن از بن: POST /bans/unban */
export async function unbanUser(userId: string): Promise<void> {
  await request("/bans/unban", {
    method: "POST",
    body: JSON.stringify({ userId: String(userId) }),
  });
}

interface BanInfoResult {
  admin?: { admin?: string | null } | null;
  /** غلط املایی در خود بک‌اند: datail */
  datail?: BanRecord | null;
}

/** جزئیات بن: GET /bans/ban-info/:userId */
export async function fetchBanInfo(
  userId: string,
  signal?: AbortSignal,
): Promise<BanDetails> {
  const result = await request<BanInfoResult>(
    `/bans/ban-info/${encodeURIComponent(userId)}`,
    { method: "GET", signal },
  );

  const info = result.result;
  if (!info?.datail) throw new Error("اطلاعات مسدودیت پیدا نشد.");

  return {
    adminPhone: info.admin?.admin ?? null,
    ban: info.datail,
  };
}
