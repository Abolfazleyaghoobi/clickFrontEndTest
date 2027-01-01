import type { DailyRevenue } from "../_types/dashboard.types";

const nf = new Intl.NumberFormat("fa-IR");
const nf2 = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 2 });
const rtf = new Intl.RelativeTimeFormat("fa", { numeric: "auto" });

export const formatNumber = (value: number) => nf.format(value);

export function toNumber(value: number | string | null | undefined): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export const sum = (values: number[]) =>
  values.reduce((total, v) => total + v, 0);

export function formatToman(value: number): string {
  return `${nf.format(value)} تومان`;
}

/** مبلغ کوتاه‌شده برای کارت‌ها: ۳٫۵۸ میلیون تومان */
export function compactToman(value: number): { value: string; unit: string } {
  const abs = Math.abs(value);
  if (abs >= 1e9) return { value: nf2.format(value / 1e9), unit: "میلیارد تومان" };
  if (abs >= 1e6) return { value: nf2.format(value / 1e6), unit: "میلیون تومان" };
  if (abs >= 1e3) return { value: nf2.format(value / 1e3), unit: "هزار تومان" };
  return { value: nf.format(value), unit: "تومان" };
}

/** برچسب کوتاه محور عمودی نمودار */
export function axisToman(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1e9) return `${nf2.format(value / 1e9)} میلیارد`;
  if (abs >= 1e6) return `${nf2.format(value / 1e6)} میلیون`;
  if (abs >= 1e3) return `${nf2.format(value / 1e3)} هزار`;
  return nf.format(value);
}

export function formatDate(value?: string | null): string {
  if (!value) return "نامشخص";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "نامشخص";
  return new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(date);
}

/** تاریخ‌های بدون ساعت (2026-12-23) را با UTC نمایش می‌دهیم تا روز جابه‌جا نشود */
const dayFmt = new Intl.DateTimeFormat("fa-IR", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const fullDayFmt = new Intl.DateTimeFormat("fa-IR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

export function shortDay(value: string): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : dayFmt.format(d);
}

export function fullDay(value: string): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : fullDayFmt.format(d);
}

export function relativeTime(value?: string | null): string {
  if (!value) return "نامشخص";
  const t = new Date(value).getTime();
  if (Number.isNaN(t)) return "نامشخص";

  const diff = (t - Date.now()) / 1000;
  const abs = Math.abs(diff);

  if (abs < 60) return "همین حالا";
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day");
  return formatDate(value);
}

export function initial(name: string | null | undefined): string {
  return (name?.trim().charAt(0) || "?").toUpperCase();
}

export type TxStatus = "approved" | "pending" | "rejected";

export function txStatus(value: string): TxStatus {
  return value === "approved" || value === "rejected" ? value : "pending";
}

/** جمع ۳۰ روز و مقایسهٔ ۱۵ روز اخیر با ۱۵ روز قبل از آن */
export function revenueSummary(rows: DailyRevenue[]) {
  const values = rows.map((r) => toNumber(r.revenue));
  const half = Math.floor(values.length / 2);
  const prev = sum(values.slice(0, half));
  const last = sum(values.slice(half));

  return {
    values,
    total: sum(values),
    pct: prev > 0 ? ((last - prev) / prev) * 100 : null,
    hasGrowthFromZero: prev === 0 && last > 0,
  };
}
