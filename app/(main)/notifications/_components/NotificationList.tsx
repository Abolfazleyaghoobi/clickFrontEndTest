"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiBell, FiRefreshCw, FiArrowLeft } from "react-icons/fi";

import NotificationCard from "./NotificationCard";
import {
  getCurrentUserId,
  getNotifications,
  getOrCreateWelcomeNotification,
} from "../_services/notification.service";
import type { NotificationListItem } from "../types/notification.types";

function isAuthenticationError(error: string): boolean {
  const message = error.trim().toLowerCase();

  return (
    message.includes("token is not found") ||
    message.includes("token not found") ||
    message.includes("unauthorized") ||
    message.includes("jwt expired") ||
    message.includes("invalid token") ||
    /\b401\b/.test(message)
  );
}

function NotificationHeader() {
  return (
    <header className="mb-7">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-sky shadow-[0_8px_30px_rgba(23,105,255,0.08)]">
          <FiBell size={21} />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            اطلاعیه‌ها
          </h1>
          <p className="mt-1 text-xs text-muted">
            پیام‌ها و اطلاعیه‌های کلیک یونیورس
          </p>
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
    </header>
  );
}

export default function NotificationList() {
  const [notifications, setNotifications] = useState<NotificationListItem[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadNotifications() {
      try {
        const userId = await getCurrentUserId();

        const [backendNotifications] = await Promise.all([
          getNotifications(userId),
        ]);

        const welcomeNotification = getOrCreateWelcomeNotification(userId);

        const otherNotifications = backendNotifications.filter(
          (item) => item.id !== welcomeNotification.id,
        );

        if (!cancelled) {
          setNotifications([welcomeNotification, ...otherNotifications]);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "دریافت اطلاعیه‌ها با خطا مواجه شد.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadNotifications();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  function handleRetry() {
    setLoading(true);
    setError("");
    setRetryCount((count) => count + 1);
  }

  const unreadCount = notifications.filter((item) => !item.isRead).length;
  const isUnauthenticated = error ? isAuthenticationError(error) : false;

  if (loading) {
    return (
      <div className="space-y-3" aria-label="در حال دریافت اطلاعیه‌ها">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.025]"
          />
        ))}
      </div>
    );
  }

  if (isUnauthenticated) {
    return (
      <div className="relative flex min-h-[50vh] items-center justify-center overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky/[0.07] blur-3xl" />

        <div className="relative flex max-w-sm flex-col items-center text-center">
          <div className="mb-6 flex size-20 items-center justify-center rounded-[26px] border border-white/[0.08] bg-white/[0.035] text-sky shadow-[0_15px_50px_rgba(23,105,255,0.09)]">
            <FiBell size={31} />
          </div>

          <h2 className="text-xl font-bold text-foreground">
            برای دریافت اطلاعیه‌ها وارد حساب کاربری شوید
          </h2>

          <p className="mt-3 text-sm leading-7 text-muted">
            برای مشاهده اطلاعیه‌های کلیک یونیورس، ابتدا وارد حساب کاربری خود
            شوید.
          </p>

          <Link
            href="/login"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-sky/20 bg-sky/10 px-5 py-2.5 text-xs font-bold text-sky transition-all duration-200 hover:border-sky/35 hover:bg-sky/15 hover:shadow-[0_8px_25px_rgba(23,105,255,0.12)]"
          >
            ورود به حساب کاربری
            <FiArrowLeft size={14} />
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <>
        <NotificationHeader />

        <div className="flex min-h-[45vh] flex-col items-center justify-center px-5 text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-red-400/15 bg-red-400/[0.07] text-red-400">
            <FiBell size={23} />
          </div>

          <h2 className="text-base font-bold text-foreground">
            دریافت اطلاعیه‌ها ناموفق بود
          </h2>

          <p className="mt-2 max-w-sm text-xs leading-7 text-muted">{error}</p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-sky/20 bg-sky/10 px-4 py-2.5 text-xs font-bold text-sky transition-colors hover:bg-sky/15"
          >
            <FiRefreshCw size={14} />
            تلاش دوباره
          </button>
        </div>
      </>
    );
  }

  if (notifications.length === 0) {
    return (
      <>
        <NotificationHeader />

        <div className="relative flex min-h-[50vh] items-center justify-center overflow-hidden">
          <div className="pointer-events-none absolute left-1/2 top-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky/[0.07] blur-3xl" />

          <div className="relative flex max-w-sm flex-col items-center text-center">
            <div className="mb-6 flex size-20 items-center justify-center rounded-[26px] border border-white/[0.08] bg-white/[0.035] text-sky shadow-[0_15px_50px_rgba(23,105,255,0.09)]">
              <FiBell size={31} />
            </div>

            <h2 className="text-xl font-bold text-foreground">
              فعلاً اطلاعیه‌ای نداری!
            </h2>

            <p className="mt-3 text-sm leading-7 text-muted">
              اطلاعیه‌های جدید کلیک یونیورس اینجا نمایش داده می‌شوند.
            </p>

            <span className="mt-6 rounded-full border border-white/[0.07] bg-white/[0.025] px-4 py-2 text-xs text-muted">
              صندوق اطلاعیه‌ها خالی است
            </span>
          </div>
        </div>
      </>
    );
  }

  return (
    <div>
      <NotificationHeader />

      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-xs text-muted">{notifications.length} اطلاعیه</p>

        <p className="text-xs text-sky">
          {unreadCount > 0
            ? `${unreadCount} خوانده‌نشده`
            : "همه خوانده شده‌اند"}
        </p>
      </div>

      <div className="space-y-3">
        {notifications.map((notification) => (
          <NotificationCard key={notification.id} notification={notification} />
        ))}
      </div>
    </div>
  );
}
