const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100/api"
).replace(/\/+$/, "");

/**
 * URL پایه سرور بدون /api — برای مسیرهایی مثل /upload/...
 */
const SERVER_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, "");

/**
 * مسیر نسبی عکس را به URL کامل تبدیل می‌کند.
 * - /upload/xxx.webp → http://localhost:3100/upload/xxx.webp
 * - http://... (کامل) → دست نمی‌زند
 * - data:/blob: → دست نمی‌زند
 * - خالی/null → ""
 */
export function resolveAssetUrl(value: string | null | undefined): string {
  if (!value) return "";

  let trimmed = value.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("winkfold:")) return trimmed;

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  // اگر مسیر مطلق سیستم‌عامل قدیمی است، فقط نام فایل را نگه دار
  if (trimmed.includes("/upload/") || trimmed.includes("\\upload\\")) {
    const parts = trimmed.split(/[\\/]/);
    const filename = parts[parts.length - 1];
    trimmed = `/upload/${filename}`;
  } else if (trimmed.includes("/upload/")) {
    const idx = trimmed.lastIndexOf("/upload/");
    trimmed = trimmed.slice(idx);
  }

  if (!trimmed.startsWith("/")) trimmed = `/${trimmed}`;
  return `${SERVER_BASE_URL}${trimmed}`;
}

export interface AccountToken {
  token_Raw?: string;
  prefix: string;
  label: string;
}

export interface BackendProfile {
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  banner_url: string | null;
  github_url: string | null;
  portolio_url: string | null;
}

export interface BackendProject {
  id: string | number;
  title: string;
  description: string;
  project_url: string;
  user_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface BackendCertificateType {
  id: string;
  key: string;
  title: string;
  iconKey: string;
  color: string;
  isActive: boolean;
}

export interface BackendCertificate {
  userId: string;
  source: string;
  certificateType: BackendCertificateType;
}

export interface BackendUser {
  id: string;
  username: string;
  phone: string;
  status?: "active" | "inactive" | "banned";
  level?: number;
  xp?: number;
  xp_to_next_level?: number;
  step_balance?: number;
  step_balance_green?: number;
  step_balance_purple?: number;
  profile: BackendProfile;
  AccountToken?: AccountToken;
  projects?: BackendProject[];
  certificates?: BackendCertificate[];
}

interface ApiResponse<T> {
  success?: boolean;
  status?: string;
  message?: string | { message?: string };
  error?: string | { message?: string };
  data?: T;
  result?: T;
}

export interface UpdateProfilePayload {
  display_name?: string;
  bio?: string | null;
  avatar_url?: File | string | null;
  banner_url?: File | null;
  github_url?: string | null;
  portolio_url?: string | null;
}

export interface UpdateAccountPayload {
  username?: string;
  phone?: string;
}

export interface ProjectPayload {
  title: string;
  description: string;
  project_url: string;
}

export interface CreateAchievementPayload {
  key: string;
  title: string;
  description: string;
  iconKey: string;
  conditionType: string;
  conditionValue: number;
  isActive: boolean;
}

export type UpdateAchievementPayload = Partial<CreateAchievementPayload>;

export interface BackendAchievement extends CreateAchievementPayload {
  id: string;
  createdAt: string;
}

/* ---------- Phone change code types ---------- */

export interface SendCodeResponse {
  success: boolean;
  message: string;
  code?: string;
}

export interface VerifyCodeResponse {
  success: boolean;
  message: string;
}

function getErrorMessage(result: ApiResponse<unknown> | null, status: number) {
  const message = result?.message;
  const error = result?.error;

  if (typeof message === "string" && message) return message;

  if (message && typeof message === "object" && message.message) {
    return message.message;
  }

  if (typeof error === "string" && error) return error;

  if (error && typeof error === "object" && error.message) {
    return error.message;
  }

  return `درخواست با خطای ${status} مواجه شد.`;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...options.headers,
    },
  });

  const result = (await response
    .json()
    .catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || result?.success === false || result?.status === "error") {
    throw new Error(getErrorMessage(result, response.status));
  }

  return result as T;
}

function getResponseData<T>(response: ApiResponse<T>): T {
  const data = response.data ?? response.result;

  if (data === undefined || data === null) {
    throw new Error(
      typeof response.message === "string"
        ? response.message
        : "پاسخ معتبری از سرور دریافت نشد.",
    );
  }

  return data;
}

// Get the authenticated user's profile.
export async function getProfile(): Promise<BackendUser> {
  const response = await request<ApiResponse<BackendUser>>("/profile", {
    method: "GET",
  });

  return getResponseData(response);
}

export async function updateProfile(
  payload: UpdateProfilePayload,
): Promise<unknown> {
  const formData = new FormData();
  let hasField = false;

  const appendText = (key: string, value: string | null | undefined) => {
    if (value === undefined) return;
    formData.append(key, value ?? "");
    hasField = true;
  };

  appendText("display_name", payload.display_name);
  appendText("bio", payload.bio);
  appendText("github_url", payload.github_url);
  appendText("portolio_url", payload.portolio_url);

  // avatar_url: null → empty string (for removal), File → file
  if (payload.avatar_url !== undefined) {
    if (payload.avatar_url === null) {
      formData.append("avatar_url", "");
    } else {
      formData.append("avatar_url", payload.avatar_url);
    }
    hasField = true;
  }

  // banner_url: same behavior
  if (payload.banner_url !== undefined) {
    if (payload.banner_url === null) {
      formData.append("banner_url", "");
    } else {
      formData.append("banner_url", payload.banner_url);
    }
    hasField = true;
  }

  if (!hasField) {
    throw new Error("حداقل یک فیلد برای ویرایش پروفایل لازم است.");
  }

  return request("/profile/update", {
    method: "PATCH",
    body: formData,
  });
}

// Update account fields such as username and phone.
export async function updateAccount(
  payload: UpdateAccountPayload,
): Promise<void> {
  const body: UpdateAccountPayload = {};

  if (payload.username !== undefined) {
    body.username = payload.username.trim();
  }

  if (payload.phone !== undefined) {
    body.phone = payload.phone.trim();
  }

  if (!body.username && !body.phone) {
    throw new Error("حداقل نام کاربری یا شماره موبایل را وارد کنید.");
  }

  await request("/profile/updateAccount", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

// Send the verification code required before changing the account phone.
// Note: the endpoint lives directly under /profile — NOT under /profile/project.
export async function sendCodeForChange(): Promise<SendCodeResponse> {
  const response = await request<ApiResponse<SendCodeResponse>>(
    "/profile/sendCodeForChange",
    {
      method: "POST",
    },
  );

  return getResponseData(response);
}

// Verify the code sent for the phone-change flow.
export async function verifyCodeForChange(
  code: string,
): Promise<VerifyCodeResponse> {
  const normalizedCode = code.trim();

  if (!normalizedCode) {
    throw new Error("کد تأیید را وارد کنید.");
  }

  const response = await request<ApiResponse<VerifyCodeResponse>>(
    "/profile/verifyCodeForChange",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        code: normalizedCode,
      }),
    },
  );

  return getResponseData(response);
}

// End the authenticated user's session.
export async function logout(): Promise<void> {
  await request("/auth/logout", {
    method: "POST",
  });
}

// Create a project for the authenticated user.
export async function createProject(
  payload: ProjectPayload,
): Promise<BackendProject> {
  const response = await request<ApiResponse<BackendProject>>(
    "/profile/project",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  return getResponseData(response);
}

// Update one of the authenticated user's projects.
export async function updateProject(
  id: string | number,
  payload: ProjectPayload,
): Promise<BackendProject> {
  if (id === "" || id === null || id === undefined) {
    throw new Error("شناسه پروژه معتبر نیست.");
  }

  const response = await request<ApiResponse<BackendProject>>(
    `/profile/project/${encodeURIComponent(String(id))}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id,
        ...payload,
      }),
    },
  );

  return getResponseData(response);
}

// Delete one of the authenticated user's projects.
export async function deleteProject(id: string | number): Promise<void> {
  if (id === "" || id === null || id === undefined) {
    throw new Error("شناسه پروژه معتبر نیست.");
  }

  await request(`/profile/project/${encodeURIComponent(String(id))}`, {
    method: "DELETE",
  });
}

// Create an achievement.
export async function createAchievement(
  payload: CreateAchievementPayload,
): Promise<BackendAchievement> {
  const response = await request<ApiResponse<BackendAchievement>>(
    "/achivement/create",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  return getResponseData(response);
}

// Update an achievement.
export async function updateAchievement(
  id: string,
  payload: UpdateAchievementPayload,
): Promise<BackendAchievement> {
  if (!id) {
    throw new Error("شناسه اچیومنت معتبر نیست.");
  }

  if (Object.keys(payload).length === 0) {
    throw new Error("حداقل یک فیلد برای ویرایش اچیومنت لازم است.");
  }

  const response = await request<ApiResponse<BackendAchievement>>(
    `/achivement/update/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  return getResponseData(response);
}

export class UserNotFoundError extends Error {
  constructor(message = "User not found") {
    super(message);
    this.name = "UserNotFoundError";
  }
}

export async function getPublicProfile(username: string): Promise<BackendUser> {
  const response = await request<ApiResponse<BackendUser>>(
    `/profile/${encodeURIComponent(username)}`,
    { method: "GET" },
  );

  const data = response.data ?? response.result;

  if (
    !data ||
    typeof data !== "object" ||
    !("id" in data) ||
    !("username" in data)
  ) {
    throw new UserNotFoundError();
  }

  return data as BackendUser;
}
