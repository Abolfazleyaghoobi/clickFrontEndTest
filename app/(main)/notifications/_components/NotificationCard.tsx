"use client";

import Link from "next/link";
import { FiBell, FiChevronLeft, FiGlobe, FiUser } from "react-icons/fi";
import type { NotificationListItem } from "../types/notification.types";

interface Props {
  notification: NotificationListItem;
}

export default function NotificationCard({ notification }: Props) {
  const isPublic = notification.audienceType === "all";

  return (
    <Link
      href={`/notifications/${encodeURIComponent(notification.id)}`}
      className={`
        group relative block overflow-hidden rounded-2xl border p-4
        transition-all duration-300 hover:-translate-y-0.5
        active:scale-[0.99]
        ${
          notification.isRead
            ? "border-white/[0.07] bg-white/[0.025] hover:border-white/[0.12] hover:bg-white/[0.045]"
            : "border-sky/20 bg-sky/[0.055] shadow-[0_8px_30px_rgba(23,105,255,0.06)] hover:border-sky/35"
        }
      `}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.045] to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

      <div className="relative flex items-center gap-3.5">
        <div
          className={`
            flex size-12 shrink-0 items-center justify-center rounded-2xl border
            ${
              notification.isRead
                ? "border-white/[0.07] bg-white/[0.035] text-muted"
                : "border-sky/20 bg-sky/10 text-sky"
            }
          `}
        >
          <FiBell size={21} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-bold text-foreground">
              {notification.type}
            </h2>

            {!notification.isRead && (
              <span className="size-2 shrink-0 rounded-full bg-sky shadow-[0_0_10px_rgba(56,189,248,0.7)]" />
            )}
          </div>

          <p className="mt-1 text-xs leading-6 text-muted">
            {notification.description ||
              "برای مشاهده متن و جزئیات اطلاعیه کلیک کنید."}
          </p>

          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted/75">
            {/* {isPublic ? <FiGlobe size={12} /> : <FiUser size={12} />} */}
            {/* <span>{isPublic ? "اطلاعیه عمومی" : "اطلاعیه خصوصی"}</span> */}
            <span className="mx-1 text-white/15">•</span>
            <span>{notification.isRead ? "خوانده‌شده" : "خوانده‌نشده"}</span>
          </div>
        </div>

        <FiChevronLeft
          size={19}
          className="shrink-0 text-muted/50 transition-all group-hover:-translate-x-1 group-hover:text-sky"
        />
      </div>
    </Link>
  );
}
