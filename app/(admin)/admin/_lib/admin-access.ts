"use client";

import { useSyncExternalStore } from "react";

/** مسیرهایی (pathname) که ادمین فعلی به آن‌ها دسترسی ندارد */
let denied: readonly string[] = [];
/** تعداد درخواست‌های GET صفحه که هنوز تمام نشده‌اند */
let pending = 0;

const EMPTY: readonly string[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** /admin/users/ و /admin/users یکی حساب می‌شوند */
export function normalizePath(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

export function markDenied(path: string) {
  const normalized = normalizePath(path);
  if (denied.includes(normalized)) return;
  denied = [...denied, normalized];
  emit();
}

export function clearDeniedPages() {
  if (denied.length === 0) return;
  denied = [];
  emit();
}

export function beginGet() {
  pending += 1;
  emit();
}

export function endGet() {
  pending = Math.max(0, pending - 1);
  emit();
}

export function useDeniedPages(): readonly string[] {
  return useSyncExternalStore(
    subscribe,
    () => denied,
    () => EMPTY,
  );
}

export function usePendingGets(): number {
  return useSyncExternalStore(
    subscribe,
    () => pending,
    () => 0,
  );
}
