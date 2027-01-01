import { isAccessDeniedMessage } from "../../_lib/access-check";
import type {
  AdminsRolesStats,
  CountResult,
  CoursesStats,
  DailyRegistrations,
  DailyRevenue,
  LatestBan,
  LatestNotification,
  LatestRegistration,
  LatestTransaction,
  SoldSteps,
  UsersStats,
} from "../_types/dashboard.types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100/api"
).replace(/\/+$/, "");

const BASE = `${API_BASE_URL}/dashboard-stats`;

/** هر ویجت جداگانه عدم دسترسی را مدیریت می‌کند، نه کل صفحه */
const SKIP_GUARD = { skipAccessGuard: true };

/** خطای عدم دسترسی: ویجت مربوطه پنهان می‌شود */
export class ForbiddenError extends Error {
  constructor() {
    super("دسترسی ندارید.");
    this.name = "ForbiddenError";
  }
}

function translateError(message: string): string {
  if (/failed to fetch|networkerror|network request failed|load failed/i.test(message)) {
    return "ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید.";
  }
  if (/unauthori[sz]ed|unauthenticated|jwt/i.test(message)) {
    return "نشست شما منقضی شده است. دوباره وارد شوید.";
  }
  return message;
}

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`/api/backend/dashboard-stats/${path}`, {
      ...SKIP_GUARD,
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new Error(
      translateError(err instanceof Error ? err.message : "Failed to fetch"),
    );
  }

  if (response.status === 403) throw new ForbiddenError();

  const body = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const message =
      body && typeof body === "object" && "message" in body
        ? String((body as { message?: unknown }).message ?? "")
        : "";

    if (isAccessDeniedMessage(message)) throw new ForbiddenError();

    throw new Error(
      message
        ? translateError(message)
        : `درخواست با خطای ${response.status} مواجه شد.`,
    );
  }

  return body as T;
}

const list = async <T>(path: string, signal?: AbortSignal): Promise<T[]> => {
  const result = await get<T[]>(path, signal);
  return Array.isArray(result) ? result : [];
};

/* ------------------------------ کارهای منتظر ------------------------------ */
export const fetchPendingTransactions = (s?: AbortSignal) =>
  get<CountResult>("pending-transactions", s);
export const fetchUnscoredProjects = (s?: AbortSignal) =>
  get<CountResult>("unscored-projects", s);
export const fetchUnscoredConferences = (s?: AbortSignal) =>
  get<CountResult>("unscored-conferences", s);
export const fetchUnansweredSupport = (s?: AbortSignal) =>
  get<CountResult>("unanswered-support", s);

/* -------------------------------- شاخص‌ها -------------------------------- */
export const fetchUsersStats = (s?: AbortSignal) =>
  get<UsersStats>("users-stats", s);
export const fetchSoldSteps = (s?: AbortSignal) =>
  get<SoldSteps>("sold-steps-month", s);
export const fetchBannedUsers = (s?: AbortSignal) =>
  list<unknown>("banned-users", s);

/* -------------------------------- نمودارها -------------------------------- */
export const fetchRevenue30 = (s?: AbortSignal) =>
  list<DailyRevenue>("revenue-last-30-days", s);
export const fetchRegistrations30 = (s?: AbortSignal) =>
  list<DailyRegistrations>("registrations-last-30-days", s);

/* ------------------------------- آخرین‌ها ------------------------------- */
export const fetchLatestTransactions = (s?: AbortSignal) =>
  list<LatestTransaction>("latest-transactions", s);
export const fetchLatestRegistrations = (s?: AbortSignal) =>
  list<LatestRegistration>("latest-registrations", s);
export const fetchLatestBans = (s?: AbortSignal) =>
  list<LatestBan>("latest-bans", s);
export const fetchLatestNotifications = (s?: AbortSignal) =>
  list<LatestNotification>("latest-notifications", s);

/* ------------------------------ محتوا و تیم ------------------------------ */
export const fetchPathsCount = (s?: AbortSignal) =>
  get<CountResult>("paths-count", s);
export const fetchCoursesStats = (s?: AbortSignal) =>
  get<CoursesStats>("courses-stats", s);
export const fetchAdminsRolesStats = (s?: AbortSignal) =>
  get<AdminsRolesStats>("admins-roles-stats", s);
