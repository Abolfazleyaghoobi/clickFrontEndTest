import type {
  NotificationAudience,
  NotificationContentBlock,
  NotificationDetail,
} from "../_types/notification.types";

export interface AdminNotification {
  id: number;
  title: string;
  audience_type: NotificationAudience;
  users: string[];
}

export type AdminNotificationDetails = Omit<NotificationDetail, "id"> & {
  id: number;
};

export type NotificationContentItem = NotificationContentBlock;

export interface CreateNotificationPayload {
  sender_name: string;
  title: string;
  content: NotificationContentItem[];
  audience_type: NotificationAudience;
  audience_ids_user?: string[];
}

export interface UpdateNotificationPayload extends CreateNotificationPayload {
  id: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getApiUrl() {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL تنظیم نشده است.");
  }

  return API_URL.replace(/\/$/, "");
}

function getBackendOrigin() {
  return new URL(getApiUrl()).origin;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`/api/backend${endpoint}`, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...options.headers,
    },
  });

  const responseText = await response.text();

  let result: unknown = {};

  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    result = { message: responseText };
  }

  if (!response.ok) {
    const message =
      typeof result === "object" &&
      result !== null &&
      "message" in result
        ? String(result.message)
        : `خطای سرور: ${response.status}`;

    throw new Error(message);
  }

  return result as T;
}

export async function getNotifications(): Promise<AdminNotification[]> {
  const result = await request<{
    success?: boolean;
    data?: AdminNotification[];
  }>("/notification/admin/notifications");

  if (!Array.isArray(result.data)) {
    throw new Error("ساختار پاسخ دریافت اطلاعیه‌ها معتبر نیست.");
  }

  return result.data;
}

export async function getNotificationById(
  id: number | string,
): Promise<AdminNotificationDetails> {
  const result = await request<{
    data?: AdminNotificationDetails;
  }>(`/notification/admin/notifications/${id}`);

  if (!result.data) {
    throw new Error("اطلاعیه موردنظر پیدا نشد.");
  }

  return result.data;
}

export async function createNotification(
  payload: CreateNotificationPayload,
) {
  return request("/notification/admin/notifications", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function updateNotification(
  id: number | string,
  payload: UpdateNotificationPayload,
) {
  return request(`/notification/admin/notifications/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteNotification(id: number | string) {
  return request(`/notification/admin/notifications/${id}`, {
    method: "DELETE",
  });
}

export async function uploadNotificationImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);

  const result = await request<{ image_url?: string }>(
    "/notification/admin/notifications/upload-image",
    {
      method: "POST",
      body: formData,
    },
  );

  if (!result.image_url) {
    throw new Error("آدرس تصویر از سرور دریافت نشد.");
  }

  return result.image_url;
}

export function getNotificationImageUrl(url: string) {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return new URL(url, getBackendOrigin()).toString();
}
