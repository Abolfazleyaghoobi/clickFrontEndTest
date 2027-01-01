"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { installAccessGuard } from "../_lib/access-fetch-guard";
import {
  clearDeniedPages,
  normalizePath,
  useDeniedPages,
  usePendingGets,
} from "../_lib/admin-access";
import AccessDenied from "./AccessDenied";

// قبل از اجرای افکت‌های صفحه‌ها نصب می‌شود تا اولین درخواست هم کنترل شود
installAccessGuard();

/** چند میلی‌ثانیه بدون درخواست تازه، یعنی صفحه آمادهٔ نمایش است */
const IDLE_MS = 150;
/** اگر پاسخ‌ها خیلی دیر آمدند، صفحه به‌هرحال نمایش داده می‌شود */
const MAX_WAIT_MS = 4000;

/**
 * تا مشخص نشود ادمین به این صفحه دسترسی دارد، هیچ چیز از صفحه دیده نمی‌شود.
 * محتوا در پس‌زمینه بارگذاری می‌شود (hidden) و بعد از تمام‌شدن درخواست‌های
 * اولیه نمایش داده می‌شود. اگر ۴۰۳ برگردد، فقط کارت «بدون دسترسی» دیده می‌شود.
 */
export default function AccessBoundary({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const path = normalizePath(pathname);

  const denied = useDeniedPages();
  const pending = usePendingGets();
  const [readyPath, setReadyPath] = useState<string | null>(null);

  const isDenied = denied.includes(path);
  const ready = readyPath === path;

  useEffect(() => {
    if (ready || isDenied) return;

    const id = setTimeout(
      () => setReadyPath(path),
      pending > 0 ? MAX_WAIT_MS : IDLE_MS,
    );

    return () => clearTimeout(id);
  }, [ready, isDenied, pending, path]);

  // با خروج از پنل ادمین (مثلاً خروج از حساب) لیست پاک می‌شود
  useEffect(() => () => clearDeniedPages(), []);

  if (isDenied) return <AccessDenied />;

  return (
    <>
      {!ready && (
        <div
          role="status"
          aria-label="در حال بررسی دسترسی"
          className="flex min-h-[60dvh] items-center justify-center"
        >
          <span className="size-8 animate-spin rounded-full border-[3px] border-foreground/15 border-t-sky-400" />
        </div>
      )}

      <div hidden={!ready}>{children}</div>
    </>
  );
}
