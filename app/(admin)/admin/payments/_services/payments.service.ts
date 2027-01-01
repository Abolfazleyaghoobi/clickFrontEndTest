import type {
  AdminTransaction,
  ReviewPayload,
  SendStepsPayload,
} from "../_types/payment.types";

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
}

/** ترجمهٔ خطاهای انگلیسی بک‌اند. خطای ناشناخته بدون تغییر نمایش داده می‌شود. */
const ERROR_TRANSLATIONS: [RegExp, string][] = [
  [
    /user not found/i,
    "کاربری با این شناسه پیدا نشد. شناسهٔ کاربر را بررسی کنید.",
  ],
  [
    /already (accepted|approved|rejected|reviewed|processed)/i,
    "این تراکنش قبلاً بررسی شده و وضعیت آن قابل تغییر نیست.",
  ],
  [/transaction not found/i, "تراکنش مورد نظر پیدا نشد."],
  [
    /unauthori[sz]ed|unauthenticated/i,
    "نشست شما منقضی شده است. دوباره وارد شوید.",
  ],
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

/** دریافت تمام تراکنش‌های کاربران */
export async function fetchAllTransactions(
  signal?: AbortSignal,
): Promise<AdminTransaction[]> {
  const result = await request<AdminTransaction[]>(
    "/transaction/get_all_transaction",
    { method: "GET", signal },
  );

  return Array.isArray(result.data) ? result.data : [];
}

/** تأیید یا رد تراکنش */
export async function reviewTransaction(
  payload: ReviewPayload,
): Promise<Partial<AdminTransaction>> {
  const message = payload.message?.trim();

  const result = await request<Partial<AdminTransaction>>(
    "/transaction/accepted",
    {
      method: "POST",
      body: JSON.stringify({
        Tid: String(payload.transactionId),
        userId: String(payload.userId),
        statusT: payload.status,
        ...(message ? { message } : {}),
      }),
    },
  );

  return result.data ?? {};
}

/** ارسال استپ به کاربر توسط ادمین */
export async function sendStepsToUser(
  payload: SendStepsPayload,
): Promise<void> {
  const message = payload.message?.trim();

  await request<string>("/transaction/add_blance_admin", {
    method: "POST",
    body: JSON.stringify({
      userID: String(payload.userId).trim(),
      status: "approved",
      blance: String(payload.amount),
      ...(message ? { message } : {}),
    }),
  });
}
