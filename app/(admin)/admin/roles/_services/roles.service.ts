import type {
  Permission,
  PermissionPayload,
  Role,
  RolePayload,
} from "../_types/roles.types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100/api"
).replace(/\/+$/, "");

interface ApiEnvelope<T> {
  success?: boolean;
  status?: string;
  message?: string | { message?: string };
  error?: string | { message?: string };
  data?: T;
}

/** ترجمهٔ خطاهای انگلیسی بک‌اند. خطای ناشناخته بدون تغییر نمایش داده می‌شود. */
const ERROR_TRANSLATIONS: [RegExp, string][] = [
  [/already exist|duplicate|unique/i, "این نام قبلاً استفاده شده است."],
  [/role not found/i, "نقش مورد نظر پیدا نشد."],
  [/permission not found/i, "دسترسی مورد نظر پیدا نشد."],
  [/not found/i, "مورد نظر پیدا نشد."],
  [
    /in use|foreign key|constraint|assigned/i,
    "این مورد در جای دیگری استفاده شده و حذف نمی‌شود.",
  ],
  [/unauthori[sz]ed|unauthenticated/i, "نشست شما منقضی شده است. دوباره وارد شوید."],
  [/forbidden|permission denied/i, "اجازهٔ انجام این عملیات را ندارید."],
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

function cleanRolePayload(payload: RolePayload): RolePayload {
  return {
    name: payload.name.trim(),
    ...(payload.color ? { color: payload.color } : {}),
    permissionIds: payload.permissionIds.map(String),
  };
}

/* ------------------------------ Permissions ------------------------------ */

export async function fetchPermissions(
  signal?: AbortSignal,
): Promise<Permission[]> {
  const result = await request<Permission[]>("/permissions/getAll", {
    method: "GET",
    signal,
  });
  return Array.isArray(result.data) ? result.data : [];
}

export async function createPermission(
  payload: PermissionPayload,
): Promise<Permission> {
  const result = await request<Permission>("/permissions/create", {
    method: "POST",
    body: JSON.stringify({ name: payload.name.trim() }),
  });
  if (!result.data) throw new Error("پاسخ معتبری از سرور دریافت نشد.");
  return result.data;
}

export async function updatePermission(
  id: string,
  payload: PermissionPayload,
): Promise<Permission> {
  const result = await request<Permission>(
    `/permissions/update/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify({ name: payload.name.trim() }) },
  );
  if (!result.data) throw new Error("پاسخ معتبری از سرور دریافت نشد.");
  return result.data;
}

export async function deletePermission(id: string): Promise<void> {
  await request(`/permissions/delete/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

/* --------------------------------- Roles --------------------------------- */

export async function fetchRoles(signal?: AbortSignal): Promise<Role[]> {
  const result = await request<Role[]>("/roles/getAll", {
    method: "GET",
    signal,
  });
  return Array.isArray(result.data) ? result.data : [];
}

export async function createRole(payload: RolePayload): Promise<Role> {
  const result = await request<Role>("/roles/create", {
    method: "POST",
    body: JSON.stringify(cleanRolePayload(payload)),
  });
  if (!result.data) throw new Error("پاسخ معتبری از سرور دریافت نشد.");
  return result.data;
}

export async function updateRole(
  id: string,
  payload: RolePayload,
): Promise<Role> {
  const result = await request<Role>(`/roles/update/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(cleanRolePayload(payload)),
  });
  if (!result.data) throw new Error("پاسخ معتبری از سرور دریافت نشد.");
  return result.data;
}

export async function deleteRole(id: string): Promise<void> {
  await request(`/roles/delete/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function updateRolePermissions(
  id: string,
  permissionIds: string[],
): Promise<Role> {
  const result = await request<Role>(
    `/roles/${encodeURIComponent(id)}/permissions`,
    {
      method: "POST",
      body: JSON.stringify({ permissionIds: permissionIds.map(String) }),
    },
  );
  if (!result.data) throw new Error("پاسخ معتبری از سرور دریافت نشد.");
  return result.data;
}
