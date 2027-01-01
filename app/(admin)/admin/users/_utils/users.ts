import { SERVER_ORIGIN } from "../_services/users.service";
import type { User, UserStatus } from "../_types/user.types";

const nf = new Intl.NumberFormat("fa-IR");

export const formatNumber = (value: number) => nf.format(value);

export function toNumber(value: number | string | null | undefined): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function formatDate(value?: string | null): string {
  if (!value) return "نامشخص";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "نامشخص";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function displayName(user: User): string {
  return user.profile?.display_name?.trim() || user.username;
}

export function getStatus(value: string): UserStatus {
  return value === "banned" || value === "inactive" ? value : "active";
}

export function resolveAvatar(path?: string | null): string {
  if (!path) return "";
  const raw = path.trim();
  if (!raw) return "";
  if (/^(https?:|data:|blob:)/i.test(raw)) return raw;
  return `${SERVER_ORIGIN}${raw.startsWith("/") ? raw : `/${raw}`}`;
}

export function matchesSearch(user: User, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  return [displayName(user), user.username, user.phone, user.id]
    .filter(Boolean)
    .some((field) => String(field).toLowerCase().includes(q));
}
