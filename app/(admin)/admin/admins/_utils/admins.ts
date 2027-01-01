import type { CandidateUser, Mentor, RoleInfo } from "../_types/admin.types";

const nf = new Intl.NumberFormat("fa-IR");

export const formatNumber = (value: number) => nf.format(value);

export const DEFAULT_ROLE_COLOR = "#1769ff";

export function isValidColor(value: string | null | undefined): value is string {
  return !!value && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
}

export function roleColor(role: Pick<RoleInfo, "color"> | null | undefined) {
  return isValidColor(role?.color) ? role!.color! : DEFAULT_ROLE_COLOR;
}

/** رنگ hex با شفافیت (دو رقم hex) */
export function alpha(hex: string, a: string): string {
  let h = hex.replace("#", "");
  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  return `#${h}${a}`;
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

export function mentorName(m: Mentor): string {
  return m.username ?? `ادمین #${m.id}`;
}

export function matchesMentor(m: Mentor, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [m.username, m.phone, m.id, m.role?.name]
    .filter(Boolean)
    .some((f) => String(f).toLowerCase().includes(q));
}

export function matchesCandidate(u: CandidateUser, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [u.username, u.phone, u.id, u.profile?.display_name]
    .filter(Boolean)
    .some((f) => String(f).toLowerCase().includes(q));
}
