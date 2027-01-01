import type { Permission, Role } from "../_types/roles.types";

const nf = new Intl.NumberFormat("fa-IR");

export const formatNumber = (value: number) => nf.format(value);

export const DEFAULT_ROLE_COLOR = "#1769ff";

export const COLOR_PRESETS = [
  "#1769ff",
  "#10b981",
  "#8b5cf6",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#06b6d4",
  "#64748b",
];

export function isValidColor(value: string | null | undefined): value is string {
  return !!value && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
}

/** رنگ نقش؛ اگر ندارد یا نامعتبر است، رنگ پیش‌فرض */
export function roleColor(role: Pick<Role, "color">): string {
  return isValidColor(role.color) ? role.color : DEFAULT_ROLE_COLOR;
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "تاریخ نامشخص";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function matchesName(item: { name: string }, query: string): boolean {
  const q = query.trim().toLowerCase();
  return !q || item.name.toLowerCase().includes(q);
}

/** تعداد نقش‌هایی که از هر دسترسی استفاده می‌کنند */
export function permissionUsage(roles: Role[]): Record<string, number> {
  const usage: Record<string, number> = {};
  for (const role of roles) {
    for (const p of role.permissions) {
      usage[p.id] = (usage[p.id] ?? 0) + 1;
    }
  }
  return usage;
}

export function sortPermissions(list: Permission[]): Permission[] {
  return [...list].sort((a, b) => a.name.localeCompare(b.name));
}
