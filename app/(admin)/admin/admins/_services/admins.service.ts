import type {
  AddMentorResult,
  CandidateUser,
  Mentor,
  RoleInfo,
} from "../_types/admin.types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100/api"
).replace(/\/+$/, "");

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
  [/already.*(mentor|admin)|mentor.*already|exist/i, "این کاربر قبلاً ادمین شده است."],
  [/mentor not found/i, "ادمین مورد نظر پیدا نشد."],
  [/user not found/i, "کاربر مورد نظر پیدا نشد."],
  [/role not found/i, "نقش مورد نظر پیدا نشد."],
  [/not found/i, "مورد نظر پیدا نشد."],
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

/** username و phone را از user هم برمی‌دارد تا لیست و پاسخ افزودن یکسان شوند */
export function normalizeMentor(raw: Mentor): Mentor {
  return {
    ...raw,
    id: String(raw.id),
    username: raw.username ?? raw.user?.username,
    phone: raw.phone ?? raw.user?.phone,
    role: raw.role ?? null,
  };
}

/** GET /admin/show_all_mentor (پاسخ در result) */
export async function fetchMentors(signal?: AbortSignal): Promise<Mentor[]> {
  const result = await request<Mentor[]>("/admin/show_all_mentor", {
    method: "GET",
    signal,
  });
  return Array.isArray(result.result) ? result.result.map(normalizeMentor) : [];
}

/** GET /roles/getAll (پاسخ در data) */
export async function fetchRoles(signal?: AbortSignal): Promise<RoleInfo[]> {
  const result = await request<RoleInfo[]>("/roles/getAll", {
    method: "GET",
    signal,
  });
  return Array.isArray(result.data) ? result.data : [];
}

/** GET /profile/show (پاسخ در data) — کاربران قابل ارتقا به ادمین */
export async function fetchUsers(
  signal?: AbortSignal,
): Promise<CandidateUser[]> {
  const result = await request<CandidateUser[]>("/profile/show", {
    method: "GET",
    signal,
  });
  return Array.isArray(result.data) ? result.data : [];
}

interface AddMentorResponse {
  mentor?: Mentor;
  generatedPassword?: string;
}

/** POST /admin/add_mentor */
export async function addMentor(payload: {
  userId: string;
  /** اختیاری: ادمین بدون نقش هم ساخته می‌شود */
  roleId?: string;
}): Promise<AddMentorResult> {
  const result = await request<AddMentorResponse>("/admin/add_mentor", {
    method: "POST",
    body: JSON.stringify({
      userId: String(payload.userId),
      ...(payload.roleId ? { roleId: String(payload.roleId) } : {}),
    }),
  });

  const mentor = result.result?.mentor;
  if (!mentor) throw new Error("پاسخ معتبری از سرور دریافت نشد.");

  return {
    mentor: normalizeMentor(mentor),
    password: result.result?.generatedPassword ?? mentor.password ?? null,
  };
}

interface PasswordResponse {
  newPassword?: string;
}

/** PATCH /admin/update_mentor_password — بک‌اند رمز جدید می‌سازد */
export async function resetMentorPassword(mentorId: string): Promise<string> {
  const result = await request<PasswordResponse>(
    "/admin/update_mentor_password",
    { method: "PATCH", body: JSON.stringify({ mentorId: String(mentorId) }) },
  );

  const password = result.result?.newPassword;
  if (!password) throw new Error("رمز جدید از سرور دریافت نشد.");
  return password;
}

interface RoleResponse {
  role?: RoleInfo;
}

/** PATCH /admin/update_mentor_role */
export async function changeMentorRole(payload: {
  mentorId: string;
  roleId: string;
}): Promise<RoleInfo | null> {
  const result = await request<RoleResponse>("/admin/update_mentor_role", {
    method: "PATCH",
    body: JSON.stringify({
      mentorId: String(payload.mentorId),
      roleId: String(payload.roleId),
    }),
  });

  return result.result?.role ?? null;
}

/** DELETE /admin/remove_mentor_role/:id */
export async function removeMentorRole(mentorId: string): Promise<void> {
  await request(
    `/admin/remove_mentor_role/${encodeURIComponent(mentorId)}`,
    { method: "DELETE" },
  );
}

/** DELETE /admin/delete_mentor/:id */
export async function deleteMentor(id: string): Promise<void> {
  await request(`/admin/delete_mentor/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
