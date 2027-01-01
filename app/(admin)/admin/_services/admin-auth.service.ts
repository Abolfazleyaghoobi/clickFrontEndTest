const API_BASE_URL = "/api/backend";

/** درخواست‌های سایدبار از کنترل «عدم دسترسی» صفحه مستثنی‌اند */
const SKIP_GUARD = { skipAccessGuard: true };

export interface CurrentAdmin {
  name: string;
  phone: string;
  role: string;
}

function readMessage(value: unknown): string | null {
  if (typeof value === "string" && value) return value;
  if (value && typeof value === "object" && "message" in value) {
    const inner = (value as { message?: unknown }).message;
    if (typeof inner === "string" && inner) return inner;
  }
  return null;
}

function translateError(message: string): string {
  if (/failed to fetch|networkerror|network request failed|load failed/i.test(message)) {
    return "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید.";
  }
  if (/unauthori[sz]ed|unauthenticated/i.test(message)) {
    return "نشست شما قبلاً منقضی شده است.";
  }
  return message;
}

/**
 * نقش ممکن است رشته (mentor_manager)، آبجکت ({ id, name, color }) یا خالی باشد.
 * خروجی همیشه رشته است؛ نبود نقش = رشتهٔ خالی.
 */
function normalizeRole(role: unknown): string {
  if (typeof role === "string") return role.trim();

  if (role && typeof role === "object" && "name" in role) {
    const name = (role as { name?: unknown }).name;
    if (typeof name === "string") return name.trim();
  }

  return "";
}

/** اطلاعات ادمینِ واردشده: GET /admin/me (پاسخ در result) */
export async function fetchCurrentAdmin(
  signal?: AbortSignal,
): Promise<CurrentAdmin> {
  const response = await fetch(`/api/backend/admin/me`, {
    ...SKIP_GUARD,
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
    signal,
  });

  const result = (await response.json().catch(() => null)) as {
    result?: { username?: string; phone?: string; role?: unknown };
  } | null;

  if (!response.ok || !result?.result?.username) {
    throw new Error("دریافت اطلاعات ادمین ناموفق بود.");
  }

  return {
    name: result.result.username,
    phone: result.result.phone ?? "",
    role: normalizeRole(result.result.role),
  };
}

/** خروج ادمین: POST /admin/auth/logout */
export async function logoutAdmin(): Promise<void> {
  let response: Response;

  try {
    response = await fetch(`/api/backend/admin/auth/logout`, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
  } catch (err) {
    throw new Error(
      translateError(err instanceof Error ? err.message : "Failed to fetch"),
    );
  }

  if (!response.ok) {
    const result = (await response.json().catch(() => null)) as {
      message?: unknown;
      error?: unknown;
    } | null;

    throw new Error(
      translateError(
        readMessage(result?.message) ??
          readMessage(result?.error) ??
          `خروج با خطای ${response.status} مواجه شد.`,
      ),
    );
  }
}

/** تعداد تراکنش‌های در انتظار بررسی: GET /transaction/get_all_transaction */
export async function fetchPendingPaymentsCount(
  signal?: AbortSignal,
): Promise<number> {
  const response = await fetch(`/api/backend/transaction/get_all_transaction`, {
    ...SKIP_GUARD,
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
    signal,
  });

  const result = (await response.json().catch(() => null)) as {
    data?: { status_transactin?: string }[];
  } | null;

  if (!response.ok || !Array.isArray(result?.data)) {
    throw new Error("دریافت تعداد تراکنش‌ها ناموفق بود.");
  }

  return result.data.filter((t) => t.status_transactin === "pending").length;
}

