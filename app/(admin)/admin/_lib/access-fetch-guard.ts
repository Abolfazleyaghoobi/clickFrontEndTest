"use client";

import { isAccessDeniedMessage } from "./access-check";
import { beginGet, endGet, markDenied } from "./admin-access";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100/api"
).replace(/\/+$/, "");

declare global {
  interface Window {
    __adminAccessGuardInstalled?: boolean;
  }
}

async function inspect(response: Response, pathAtCall: string) {
  try {
    if (response.status === 403) {
      markDenied(pathAtCall);
      return;
    }

    const body = (await response.json().catch(() => null)) as {
      message?: unknown;
    } | null;

    if (
      typeof body?.message === "string" &&
      isAccessDeniedMessage(body.message)
    ) {
      markDenied(pathAtCall);
    }
  } catch {
    // بررسی پاسخ هرگز نباید درخواست اصلی را خراب کند
  }
}

/**
 * فقط درخواست‌های GET به API در بخش ادمین کنترل و شمرده می‌شوند.
 * درخواست‌هایی که با skipAccessGuard علامت خورده‌اند (سایدبار) نادیده‌اند.
 * عملیات POST/PATCH/DELETE کل صفحه را نمی‌بندند.
 */
export function installAccessGuard() {
  if (typeof window === "undefined" || window.__adminAccessGuardInstalled) {
    return;
  }
  window.__adminAccessGuardInstalled = true;

  const original = window.fetch.bind(window);

  window.fetch = async (input, init) => {
    const pathAtCall = window.location.pathname;

    const method = (
      init?.method ?? (input instanceof Request ? input.method : "GET")
    ).toUpperCase();

    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;

    const skip = (init as { skipAccessGuard?: boolean } | undefined)
      ?.skipAccessGuard;

    const tracked =
      pathAtCall.startsWith("/admin") &&
      !pathAtCall.startsWith("/admin/login") &&
      method === "GET" &&
      !skip &&
      url.includes("/api/backend/");

    if (tracked) beginGet();

    try {
      const response = await original(input, init);

      // بررسی پاسخ قبل از تمام‌شدن شمارش، تا صفحه قبل از تشخیص ۴۰۳ نمایش داده نشود
      if (tracked && !response.ok) {
        await inspect(response.clone(), pathAtCall);
      }

      return response;
    } finally {
      if (tracked) endGet();
    }
  };
}
