import type {
  ApiResponse,
  ConferenceSubmission,
  ConferenceReview,
  ReviewConferencePayload,
} from "../_types/conference.types";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(
  /\/+$/,
  "",
);

const CONFERENCES_PATH = "/study_desk/admin/conferences";

function getAuthHeaders(): Record<string, string> {
  return {};
}

/** تبدیل مسیر فایل آپلودشده به آدرس کامل بک‌اند */
export function resolveFileUrl(url?: string | null): string {
  if (!url) return "";

  if (
    /^(https?:)?\/\//i.test(url) ||
    url.startsWith("blob:") ||
    url.startsWith("data:")
  ) {
    return url;
  }

  const backendOrigin = API_BASE_URL.replace(/\/api\/?$/i, "");

  return `${backendOrigin}${url.startsWith("/") ? "" : "/"}${url}`;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const hasBody = init.body !== undefined && init.body !== null;

  const response = await fetch(`/api/backend${path}`, {
    ...init,
    headers: {
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...getAuthHeaders(),
      ...init.headers,
    },
    credentials: "include",
  });

  let json: ApiResponse<T> | null = null;

  try {
    json = (await response.json()) as ApiResponse<T>;
  } catch {
    json = null;
  }

  if (!response.ok || (json && json.success === false)) {
    throw new Error(json?.message || `درخواست ناموفق بود (${response.status})`);
  }

  if (!json) {
    throw new Error("پاسخ نامعتبر از سرور دریافت شد.");
  }

  return json.data;
}

export const conferencesService = {
  /** GET /api/study_desk/admin/conferences */
  async list(): Promise<ConferenceSubmission[]> {
    const data = await request<ConferenceSubmission[]>(CONFERENCES_PATH, {
      method: "GET",
      cache: "no-store",
    });

    return Array.isArray(data) ? data : [];
  },

  /** POST /api/study_desk/admin/conferences/:id/review */
  async review(
    id: string,
    payload: ReviewConferencePayload,
  ): Promise<ConferenceReview> {
    if (
      !Number.isInteger(payload.rating) ||
      payload.rating < 1 ||
      payload.rating > 10
    ) {
      throw new Error("نمره باید عددی صحیح بین ۱ تا ۱۰ باشد.");
    }

    return request<ConferenceReview>(
      `${CONFERENCES_PATH}/${encodeURIComponent(id)}/review`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
  },
};
