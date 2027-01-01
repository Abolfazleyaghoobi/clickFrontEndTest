import { SERVER_ORIGIN } from "../_services/payments.service";
import type {
  AdminTransaction,
  PaymentStatus,
  StepType,
} from "../_types/payment.types";

const nf = new Intl.NumberFormat("fa-IR");

export const formatNumber = (value: number) => nf.format(value);

export function toNumber(value: number | string | null | undefined): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function formatPrice(value: number | string): string {
  return `${formatNumber(toNumber(value))} تومان`;
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "تاریخ نامشخص";

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function getStatus(value: string): PaymentStatus {
  return value === "approved" || value === "rejected" ? value : "pending";
}

export function getStepType(value: string): StepType {
  return value === "green" ? "green" : "purple";
}

/** مسیر نهایی: {SERVER_ORIGIN}/upload/transactions/{file} */
export function resolveReceiptUrl(path: string | null | undefined): string {
  if (!path) return "";
  const raw = String(path).trim();
  if (!raw) return "";
  if (raw.startsWith("data:") || raw.startsWith("blob:")) return raw;

  const file = raw.split(/[?#]/)[0].split("/").filter(Boolean).pop();
  return file
    ? `${SERVER_ORIGIN}/upload/transactions/${encodeURIComponent(file)}`
    : "";
}

export function matchesSearch(item: AdminTransaction, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  return [item.id, item.user?.username, item.user?.phone, item.user?.id]
    .filter(Boolean)
    .some((field) => String(field).toLowerCase().includes(q));
}
