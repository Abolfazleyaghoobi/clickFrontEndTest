import type {
  NotificationAudience,
  NotificationContentBlock,
  NotificationDetail,
  NotificationListItem,
} from "../types/notification.types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3100/api"
).replace(/\/+$/, "");

const SERVER_BASE_URL = API_BASE_URL.replace(/\/api$/, "");

export const WELCOME_NOTIFICATION_PREFIX = "welcome-";

const WELCOME_STORAGE_PREFIX = "click-university-welcome-";

interface ApiResponse<T> {
  success?: boolean;
  status?: string;
  message?: string;
  error?: string;
  data?: T;
}

interface BackendNotificationListItem {
  id: string | number;
  type?: string;
  audience_type?: string;
  is_read?: boolean;
}

interface BackendNotificationsResponse {
  notifications?: BackendNotificationListItem[];
  user?: BackendNotificationListItem[];
}

interface BackendNotificationDetail {
  id?: string | number;
  sender_name?: string;
  title?: string;
  content?: unknown;
  audience_type?: string;
  created_by?: string | number;
  created_at?: string;
  deleted_at?: string | null;
  notification?: BackendNotificationDetail;
}

interface WelcomeNotificationStorage {
  createdAt: string;
  isRead: boolean;
}

function getErrorMessage(
  result: ApiResponse<unknown> | null,
  status: number,
): string {
  return (
    result?.message || result?.error || `درخواست با خطای ${status} مواجه شد.`
  );
}

async function post<T>(
  endpoint: string,
  body: Record<string, string>,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const result = (await response
    .json()
    .catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || result?.success === false || result?.status === "error") {
    throw new Error(getErrorMessage(result, response.status));
  }

  if (!result || result.data === undefined || result.data === null) {
    throw new Error(result?.message || "پاسخ معتبری از سرور دریافت نشد.");
  }

  return result.data;
}

export async function getCurrentUserId(): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/profile`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  const result = (await response.json().catch(() => null)) as ApiResponse<{
    id?: string | number;
  }> | null;

  if (!response.ok) {
    throw new Error(getErrorMessage(result, response.status));
  }

  const userId = result?.data?.id;

  if (userId === undefined || userId === null || userId === "") {
    throw new Error("شناسه کاربر از سرور دریافت نشد.");
  }

  return String(userId);
}

function normalizeAudience(value?: string): NotificationAudience {
  return value === "user" ? "user" : "all";
}

function normalizeListItem(
  item: BackendNotificationListItem,
): NotificationListItem {
  return {
    id: String(item.id),
    type: item.type || "اطلاعیه جدید",
    audienceType: normalizeAudience(item.audience_type),
    isRead: Boolean(item.is_read),
  };
}

function normalizeContent(value: unknown): NotificationContentBlock[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((block): NotificationContentBlock[] => {
    if (!block || typeof block !== "object") return [];

    const item = block as Record<string, unknown>;

    if (item.type === "text" && typeof item.value === "string") {
      return [{ type: "text", value: item.value }];
    }

    if (item.type === "image" && typeof item.url === "string") {
      return [
        {
          type: "image",
          url: item.url,
          alt: typeof item.alt === "string" ? item.alt : "",
        },
      ];
    }

    return [];
  });
}

export async function getNotifications(
  userId?: string,
): Promise<NotificationListItem[]> {
  const resolvedUserId = userId || (await getCurrentUserId());

  const data = await post<BackendNotificationsResponse>(
    "/notification/user/notifications",
    { user_id: resolvedUserId },
  );

  const publicNotifications = Array.isArray(data.notifications)
    ? data.notifications.map(normalizeListItem)
    : [];

  const privateNotifications = Array.isArray(data.user)
    ? data.user.map(normalizeListItem)
    : [];

  const uniqueNotifications = new Map<string, NotificationListItem>();

  [...publicNotifications, ...privateNotifications].forEach((item) => {
    uniqueNotifications.set(item.id, item);
  });

  return Array.from(uniqueNotifications.values());
}

const notificationDetailRequests = new Map<
  string,
  Promise<NotificationDetail>
>();

export function getNotificationDetail(
  notificationId: string,
): Promise<NotificationDetail> {
  const id = notificationId.trim();

  if (!id) {
    return Promise.reject(new Error("شناسه اطلاعیه معتبر نیست."));
  }

  const existingRequest = notificationDetailRequests.get(id);

  if (existingRequest) {
    return existingRequest;
  }

  const request = (async (): Promise<NotificationDetail> => {
    const userId = await getCurrentUserId();

    const data = await post<BackendNotificationDetail>(
      "/notification/user/notifications/detial",
      {
        user_id: userId,
        id,
      },
    );

    const notification = data?.notification ?? data;

    if (
      !notification ||
      notification.id === undefined ||
      notification.id === null
    ) {
      throw new Error("اطلاعیه موردنظر پیدا نشد.");
    }

    return {
      id: String(notification.id),
      sender_name: notification.sender_name || "پشتیبانی کلیک",
      title: notification.title || "اطلاعیه",
      content: normalizeContent(notification.content),
      audience_type: normalizeAudience(notification.audience_type),
      created_by: String(notification.created_by ?? ""),
      created_at: notification.created_at || "",
      deleted_at: notification.deleted_at ?? null,
    };
  })();

  notificationDetailRequests.set(id, request);

  const clearRequest = () => {
    if (notificationDetailRequests.get(id) === request) {
      notificationDetailRequests.delete(id);
    }
  };

  void request.then(clearRequest, clearRequest);

  return request;
}

// خواندن وضعیت اطلاعیه خوش‌آمدگویی از حافظه مرورگر
function getWelcomeStorageKey(userId: string): string {
  return `${WELCOME_STORAGE_PREFIX}${userId}`;
}

function readWelcomeStorage(userId: string): WelcomeNotificationStorage | null {
  try {
    const value = localStorage.getItem(getWelcomeStorageKey(userId));

    if (!value) return null;

    const parsed = JSON.parse(value) as Partial<WelcomeNotificationStorage>;

    if (
      typeof parsed.createdAt !== "string" ||
      typeof parsed.isRead !== "boolean"
    ) {
      return null;
    }

    return {
      createdAt: parsed.createdAt,
      isRead: parsed.isRead,
    };
  } catch {
    return null;
  }
}

function writeWelcomeStorage(
  userId: string,
  value: WelcomeNotificationStorage,
): void {
  try {
    localStorage.setItem(getWelcomeStorageKey(userId), JSON.stringify(value));
  } catch {
    // Storage may be unavailable in private browsing or restricted environments.
  }
}

// ایجاد اطلاعیه خوش‌آمدگویی برای اولین ورود هر کاربر
export function getOrCreateWelcomeNotification(
  userId: string,
): NotificationListItem {
  let stored = readWelcomeStorage(userId);

  if (!stored) {
    stored = {
      createdAt: new Date().toISOString(),
      isRead: false,
    };

    writeWelcomeStorage(userId, stored);
  }

  return {
    id: `${WELCOME_NOTIFICATION_PREFIX}${userId}`,
    type: "به دانشگاه کلیک خوش آمدید.",
    audienceType: "user",
    isRead: stored.isRead,
    description:
      "مسیر یادگیری و ساختن آینده‌ات را از همین‌جا شروع کن؛ کلیک همراه توست.",
  };
}

// دریافت جزئیات اطلاعیه خوش‌آمدگویی
export function getWelcomeNotificationDetail(
  userId: string,
): NotificationDetail | null {
  const stored = readWelcomeStorage(userId);

  if (!stored) return null;

  return {
    id: `${WELCOME_NOTIFICATION_PREFIX}${userId}`,
    sender_name: "دانشگاه کلیک",
    title: "به دانشگاه کلیک خوش آمدید.",
    content: [
      {
        type: "text",
        value:
          "به کلیک خوش آمدید؛ جایی برای یادگیری، تجربه‌کردن و تبدیل علاقه‌هایت به مهارت‌های واقعی.\n\nاینجا قرار است قدم‌به‌قدم دانش بیشتری به دست بیاوری، چیزهای تازه کشف کنی و توانایی‌هایت را به چالش بکشی.\n\nهر درس، یک قدم به جلوست؛ هر تمرین، فرصتی برای قوی‌تر شدن و هر پروژه، فرصتی برای ساختن چیزی که به آن افتخار کنی.\n\nبا انگیزه شروع کن، با پشتکار ادامه بده و از مسیر یادگیری لذت ببر.\n\nآینده‌ای که می‌خواهی بسازی، از همین‌جا شروع می‌شود. 💙",
      },
    ],
    audience_type: "user",
    created_by: "system",
    created_at: stored.createdAt,
    deleted_at: null,
  };
}

// ثبت مشاهده اطلاعیه خوش‌آمدگویی
export function markWelcomeNotificationAsRead(userId: string): void {
  const stored = readWelcomeStorage(userId);

  if (!stored) return;

  writeWelcomeStorage(userId, {
    ...stored,
    isRead: true,
  });
}

export function resolveNotificationImageUrl(value: string): string {
  const url = value.trim();

  if (
    !url ||
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:") ||
    url.startsWith("blob:")
  ) {
    return url;
  }

  const path = url.startsWith("/") ? url : `/${url}`;

  return `${SERVER_BASE_URL}${path}`;
}
