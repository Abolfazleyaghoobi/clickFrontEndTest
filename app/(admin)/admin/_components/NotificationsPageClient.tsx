"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  FiBell,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiEdit3,
  FiX,
  FiUsers,
  FiGlobe,
  FiEye,
  FiLoader,
  FiAlertCircle,
  FiCalendar,
  FiCheck,
  FiCheckSquare,
  FiSquare,
} from "react-icons/fi";

import {
  deleteNotification,
  getNotificationById,
  getNotifications,
  getNotificationImageUrl,
} from "../_services/notification.service";

import type {
  AdminNotification,
  AdminNotificationDetails,
} from "../_services/notification.service";

function formatDate(date: string) {
  if (!date) return "نامشخص";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "نامشخص";

  return parsed.toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function normalizeNotifications(data: AdminNotification[]) {
  return data.map((item) => ({
    ...item,
    users: Array.isArray(item.users) ? item.users : [],
  }));
}

export default function NotificationsPageClient() {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [selectedNotification, setSelectedNotification] =
    useState<AdminNotificationDetails | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);

  const [deleting, setDeleting] = useState<number | null>(null);
  const [notificationToDelete, setNotificationToDelete] =
    useState<AdminNotification | null>(null);

  // Multi-selection
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(() => new Set());
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  // Initial request
  useEffect(() => {
    let cancelled = false;

    getNotifications()
      .then((data) => {
        if (cancelled) return;
        setNotifications(normalizeNotifications(data));
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "دریافت اطلاعیه‌ها ناموفق بود.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Load notifications
  const loadNotifications = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const data = await getNotifications();
      setNotifications(normalizeNotifications(data));
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "دریافت اطلاعیه‌ها ناموفق بود.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return notifications;

    return notifications.filter((notification) => {
      return (
        notification.title.toLowerCase().includes(query) ||
        String(notification.id).includes(query) ||
        notification.users.some((user) => user.toLowerCase().includes(query))
      );
    });
  }, [notifications, search]);

  // Statistics
  const statistics = useMemo(
    () => ({
      total: notifications.length,
      public: notifications.filter((item) => item.audience_type === "all")
        .length,
      private: notifications.filter((item) => item.audience_type === "user")
        .length,
    }),
    [notifications],
  );

  // Selection
  const allVisibleSelected =
    filteredNotifications.length > 0 &&
    filteredNotifications.every((item) => selectedIds.has(item.id));

  function toggleSelectionMode() {
    if (bulkDeleting) return;

    setSelectionMode((current) => !current);
    setSelectedIds(new Set());
    setBulkDeleteConfirm(false);
  }

  function toggleNotificationSelection(id: number) {
    if (bulkDeleting) return;

    setSelectedIds((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }

  function toggleSelectAll() {
    if (bulkDeleting) return;

    setSelectedIds((current) => {
      const next = new Set(current);

      if (allVisibleSelected) {
        filteredNotifications.forEach((item) => next.delete(item.id));
      } else {
        filteredNotifications.forEach((item) => next.add(item.id));
      }

      return next;
    });
  }

  function cancelSelection() {
    if (bulkDeleting) return;

    setSelectionMode(false);
    setSelectedIds(new Set());
    setBulkDeleteConfirm(false);
  }

  // Notification details
  async function openDetails(id: number) {
    setDetailsLoading(true);
    setError("");
    setSelectedNotification(null);

    try {
      const details = await getNotificationById(id);
      setSelectedNotification(details);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "دریافت جزئیات اطلاعیه ناموفق بود.",
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  function closeDetails() {
    if (deleting !== null) return;
    setSelectedNotification(null);
  }

  // Single delete
  function requestDelete(notification: AdminNotification) {
    setNotificationToDelete(notification);
  }

  function closeDeleteModal() {
    if (deleting !== null) return;
    setNotificationToDelete(null);
  }

  async function handleDelete() {
    if (!notificationToDelete || deleting !== null) return;

    const id = notificationToDelete.id;

    setDeleting(id);
    setError("");

    try {
      await deleteNotification(id);

      setNotificationToDelete(null);

      if (selectedNotification?.id === id) {
        setSelectedNotification(null);
      }

      setSelectedIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });

      await loadNotifications(true);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "حذف اطلاعیه انجام نشد.",
      );
    } finally {
      setDeleting(null);
    }
  }

  // Bulk delete
  async function handleBulkDelete() {
    if (selectedIds.size === 0 || bulkDeleting) return;

    const ids = Array.from(selectedIds);

    setBulkDeleting(true);
    setError("");

    try {
      const results = await Promise.allSettled(
        ids.map((id) => deleteNotification(id)),
      );

      const successfulIds = new Set(
        ids.filter((_, index) => results[index].status === "fulfilled"),
      );

      const failedIds = ids.filter((id) => !successfulIds.has(id));

      if (selectedNotification && successfulIds.has(selectedNotification.id)) {
        setSelectedNotification(null);
      }

      setNotifications((current) =>
        current.filter((item) => !successfulIds.has(item.id)),
      );

      setSelectedIds(new Set(failedIds));
      setBulkDeleteConfirm(false);

      if (failedIds.length > 0) {
        setError(
          `${successfulIds.size} اطلاعیه حذف شد؛ حذف ${failedIds.length} اطلاعیه ناموفق بود.`,
        );
      } else {
        setSelectionMode(false);
        setSelectedIds(new Set());
      }
    } finally {
      setBulkDeleting(false);
    }
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen px-4 py-8 text-white sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Header */}
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sky-300">
              <FiBell size={18} />
              <span className="text-xs font-semibold tracking-wide">
                مدیریت ارتباطات
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              اطلاعیه‌ها
            </h1>

            <p className="mt-2 text-sm leading-7 text-white/40">
              اطلاعیه‌های عمومی و اختصاصی دانشگاه را مدیریت کنید.
            </p>
          </div>

          {/* Create notification */}
          <Link
            href="/admin/notifications/new"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 text-sm font-semibold text-white transition hover:bg-sky-400 active:scale-[0.98]"
          >
            <FiPlus size={17} />
            ایجاد اطلاعیه
          </Link>
        </header>

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              title: "تمام اطلاعیه‌ ها",
              value: statistics.total,
              icon: FiBell,
              color: "text-sky-300",
            },
            {
              title: "اطلاعیه‌ های عمومی",
              value: statistics.public,
              icon: FiGlobe,
              color: "text-emerald-300",
            },
            {
              title: "اطلاعیه‌ های محدود",
              value: statistics.private,
              icon: FiUsers,
              color: "text-violet-300",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-white/40">{stat.title}</p>
                    <p className="mt-3 text-2xl font-bold tabular-nums">
                      {stat.value}
                    </p>
                  </div>

                  <div
                    className={`flex size-11 items-center justify-center rounded-xl bg-white/[0.04] ${stat.color}`}
                  >
                    <Icon size={20} />
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Search */}
        <section className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <FiSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="جستجو بر اساس عنوان، شناسه یا مخاطب..."
              className="h-12 w-full rounded-xl border border-white/[0.07] bg-white/[0.025] pr-11 pl-4 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-sky-400/30"
            />
          </div>

          <button
            type="button"
            onClick={() => loadNotifications(true)}
            disabled={refreshing || bulkDeleting}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 text-sm text-white/60 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-50"
          >
            <FiRefreshCw className={refreshing ? "animate-spin" : ""} />
            بروزرسانی
          </button>
        </section>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-400/15 bg-rose-400/[0.06] p-4 text-sm text-rose-200">
            <FiAlertCircle className="mt-0.5 shrink-0" />

            <div className="min-w-0 flex-1">{error}</div>

            <button
              type="button"
              onClick={() => loadNotifications()}
              className="shrink-0 text-xs underline underline-offset-4"
            >
              تلاش مجدد
            </button>
          </div>
        )}

        {/* Notifications List */}
        <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]">
          {/* List Toolbar */}
          <div className="flex flex-col gap-3 border-b border-white/[0.06] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-center gap-3">
              <h2 className="text-sm font-semibold">فهرست اطلاعیه‌ها</h2>

              <span className="text-xs text-white/35">
                {filteredNotifications.length} مورد
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectionMode ? (
                <>
                  <span className="ml-1 text-xs text-sky-300">
                    {selectedIds.size} مورد انتخاب شده
                  </span>

                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    disabled={
                      filteredNotifications.length === 0 || bulkDeleting
                    }
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] px-3 text-xs text-white/65 transition hover:bg-white/[0.06] disabled:opacity-40"
                  >
                    {allVisibleSelected ? (
                      <FiCheckSquare size={15} />
                    ) : (
                      <FiSquare size={15} />
                    )}

                    {allVisibleSelected ? "لغو انتخاب همه" : "انتخاب همه"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setBulkDeleteConfirm(true)}
                    disabled={selectedIds.size === 0 || bulkDeleting}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-rose-500 px-3 text-xs font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <FiTrash2 size={14} />
                    حذف انتخاب‌شده‌ها
                  </button>

                  <button
                    type="button"
                    onClick={cancelSelection}
                    disabled={bulkDeleting}
                    className="flex size-9 items-center justify-center rounded-lg border border-white/[0.08] text-white/50 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
                    title="لغو انتخاب"
                  >
                    <FiX size={16} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={toggleSelectionMode}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] px-3 text-xs text-white/60 transition hover:border-sky-400/20 hover:bg-sky-400/[0.05] hover:text-sky-200"
                >
                  <FiCheck size={15} />
                  انتخاب
                </button>
              )}
            </div>
          </div>

          {/* List Content */}
          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
              <FiLoader className="animate-spin text-sky-300" size={25} />
              <p className="text-sm text-white/40">
                در حال دریافت اطلاعیه‌ها...
              </p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-white/30">
                <FiBell size={23} />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-white/70">
                {search ? "نتیجه‌ای پیدا نشد" : "هنوز اطلاعیه‌ای ثبت نشده است"}
              </h3>

              <p className="mt-2 text-xs text-white/30">
                {search
                  ? "عبارت جستجو را تغییر دهید."
                  : "با ایجاد اطلاعیه جدید، آن را در این قسمت مشاهده خواهید کرد."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.05]">
              {filteredNotifications.map((notification) => {
                const isSelected = selectedIds.has(notification.id);

                return (
                  <article
                    key={notification.id}
                    onClick={() => {
                      if (selectionMode && !bulkDeleting) {
                        toggleNotificationSelection(notification.id);
                      }
                    }}
                    className={`group flex flex-col gap-4 px-4 py-5 transition sm:flex-row sm:items-center sm:px-5 ${
                      selectionMode
                        ? "cursor-pointer"
                        : "hover:bg-white/[0.025]"
                    } ${
                      isSelected
                        ? "bg-sky-400/[0.07]"
                        : selectionMode
                          ? "hover:bg-white/[0.035]"
                          : ""
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      {/* Selection Checkbox */}
                      {selectionMode && (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            toggleNotificationSelection(notification.id);
                          }}
                          disabled={bulkDeleting}
                          className={`mt-2 flex size-6 shrink-0 items-center justify-center rounded-md border transition ${
                            isSelected
                              ? "border-sky-400 bg-sky-500 text-white"
                              : "border-white/20 text-transparent hover:border-sky-400/50"
                          }`}
                          aria-label={
                            isSelected ? "لغو انتخاب اطلاعیه" : "انتخاب اطلاعیه"
                          }
                        >
                          {isSelected && <FiCheck size={15} />}
                        </button>
                      )}

                      {/* Audience Icon */}
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-sky-300">
                        {notification.audience_type === "all" ? (
                          <FiGlobe size={18} />
                        ) : (
                          <FiUsers size={18} />
                        )}
                      </div>

                      {/* Notification Information */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm font-semibold text-white/90">
                            {notification.title}
                          </h3>

                          <span
                            className={`rounded-full border px-2 py-1 text-[10px] ${
                              notification.audience_type === "all"
                                ? "border-emerald-400/15 bg-emerald-400/[0.07] text-emerald-300"
                                : "border-violet-400/15 bg-violet-400/[0.07] text-violet-300"
                            }`}
                          >
                            {notification.audience_type === "all"
                              ? "عمومی"
                              : "محدود"}
                          </span>
                        </div>

                        <p className="mt-2 text-xs text-white/30">
                          شناسه: {notification.id}
                          {notification.audience_type === "user" &&
                            ` · ${notification.users.length} مخاطب`}
                        </p>

                        {notification.users.length > 0 && (
                          <p className="mt-1 truncate text-xs text-white/25">
                            {notification.users.join("، ")}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    {!selectionMode && (
                      <div className="flex shrink-0 items-center gap-2">
                        {/* Details */}
                        <button
                          type="button"
                          onClick={() => openDetails(notification.id)}
                          className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.07] px-3 text-xs text-white/60 transition hover:border-sky-400/20 hover:bg-sky-400/[0.06] hover:text-sky-200"
                        >
                          <FiEye size={14} />
                          جزئیات
                        </button>

                        {/* Edit */}
                        <Link
                          href={`/admin/notifications/${notification.id}/edit`}
                          onClick={(event) => event.stopPropagation()}
                          title="ویرایش اطلاعیه"
                          aria-label={`ویرایش اطلاعیه ${notification.title}`}
                          className="flex size-9 items-center justify-center rounded-lg border border-white/[0.07] text-white/45 transition hover:border-sky-400/25 hover:bg-sky-400/[0.08] hover:text-sky-300"
                        >
                          <FiEdit3 size={15} />
                        </Link>

                        {/* Delete */}
                        <button
                          type="button"
                          onClick={() => requestDelete(notification)}
                          disabled={deleting !== null || bulkDeleting}
                          className="flex size-9 items-center justify-center rounded-lg border border-white/[0.07] text-white/35 transition hover:border-rose-400/20 hover:bg-rose-400/[0.07] hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
                          title="حذف اطلاعیه"
                        >
                          {deleting === notification.id ? (
                            <FiLoader size={15} className="animate-spin" />
                          ) : (
                            <FiTrash2 size={15} />
                          )}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Details Modal */}
      {(selectedNotification || detailsLoading) && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDetails();
          }}
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0b1423] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
              <h2 className="text-sm font-bold">جزئیات اطلاعیه</h2>

              <button
                type="button"
                onClick={closeDetails}
                className="flex size-9 items-center justify-center rounded-lg text-white/40 transition hover:bg-white/[0.06] hover:text-white"
              >
                <FiX size={18} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex min-h-52 items-center justify-center">
                <FiLoader className="animate-spin text-sky-300" size={25} />
              </div>
            ) : (
              selectedNotification && (
                <>
                  <div className="max-h-[65vh] space-y-5 overflow-y-auto p-5">
                    <div>
                      <span className="text-[11px] text-white/35">
                        عنوان اطلاعیه
                      </span>

                      <h3 className="mt-2 text-lg font-bold">
                        {selectedNotification.title}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                        <p className="text-[10px] text-white/35">ارسال‌کننده</p>

                        <p className="mt-2 text-sm">
                          {selectedNotification.sender_name}
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                        <p className="text-[10px] text-white/35">مخاطبان</p>

                        <p className="mt-2 text-sm">
                          {selectedNotification.audience_type === "all"
                            ? "همه کاربران"
                            : "کاربران منتخب"}
                        </p>
                      </div>

                      <div className="col-span-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                        <p className="text-[10px] text-white/35">تاریخ ایجاد</p>

                        <p className="mt-2 flex items-center gap-2 text-sm">
                          <FiCalendar size={14} className="text-sky-300" />
                          {formatDate(selectedNotification.created_at)}
                        </p>
                      </div>
                    </div>

                    <section>
                      <h4 className="mb-3 text-xs font-semibold text-white/60">
                        محتوای اطلاعیه
                      </h4>

                      <div className="space-y-3">
                        {selectedNotification.content.map((item, index) => (
                          <div key={index}>
                            {item.type === "text" ? (
                              <p className="whitespace-pre-wrap text-sm leading-8 text-white/70">
                                {item.value}
                              </p>
                            ) : (
                              <div className="overflow-hidden rounded-xl border border-white/[0.07]">
                                <img
                                  src={getNotificationImageUrl(item.url)}
                                  alt={item.alt}
                                  className="max-h-72 w-full object-contain"
                                />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>

                  <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] p-4 sm:flex-row sm:justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        const notification = notifications.find(
                          (item) => item.id === selectedNotification.id,
                        );

                        if (notification) {
                          requestDelete(notification);
                        }
                      }}
                      disabled={deleting !== null}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-rose-400/15 px-4 text-xs text-rose-300 transition hover:bg-rose-400/10 disabled:opacity-40"
                    >
                      <FiTrash2 size={14} />
                      حذف اطلاعیه
                    </button>

                    <Link
                      href={`/admin/notifications/${selectedNotification.id}/edit`}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 text-xs font-semibold text-white transition hover:bg-sky-400"
                    >
                      <FiEdit3 size={14} />
                      ویرایش اطلاعیه
                    </Link>
                  </div>
                </>
              )
            )}
          </div>
        </div>
      )}

      {/* Single Delete Confirmation */}
      {notificationToDelete && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDeleteModal();
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-notification-title"
            aria-describedby="delete-notification-description"
            className="my-auto w-full max-w-md overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0d1726] shadow-[0_24px_100px_rgba(0,0,0,0.55)]"
          >
            {/* Header */}
            <div className="border-b border-white/[0.07] px-5 pb-5 pt-6 sm:px-6">
              <div className="flex items-start gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-400/[0.09] text-rose-400">
                  <FiTrash2 size={21} />
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <h2
                    id="delete-notification-title"
                    className="text-base font-bold text-white"
                  >
                    حذف اطلاعیه
                  </h2>

                  <p className="mt-1.5 text-xs leading-6 text-white/40">
                    تأیید نهایی برای حذف این اطلاعیه
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeDeleteModal}
                  disabled={deleting !== null}
                  aria-label="بستن پنجره"
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-white/35 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiX size={18} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="space-y-4 px-5 py-5 sm:px-6">
              <p
                id="delete-notification-description"
                className="text-sm leading-8 text-white/65"
              >
                آیا از حذف اطلاعیه زیر اطمینان داری؟
              </p>

              <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-sky-300">
                    <FiBell size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold leading-7 text-white">
                      {notificationToDelete.title}
                    </p>

                    <p className="mt-1 text-[11px] text-white/35">
                      شناسه اطلاعیه: {notificationToDelete.id}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/[0.13] bg-rose-400/[0.045] p-3.5">
                <FiAlertCircle
                  size={16}
                  className="mt-0.5 shrink-0 text-rose-300"
                />

                <p className="text-xs leading-6 text-rose-200/75">
                  این عملیات قابل بازگشت نیست و اطلاعیه پس از حذف از فهرست خارج
                  خواهد شد.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-1 gap-2.5 border-t border-white/[0.07] bg-black/[0.12] p-4 sm:grid-cols-2 sm:p-5">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleting !== null}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.025] px-4 text-sm font-medium text-white/65 transition hover:border-white/[0.15] hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                انصراف
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting !== null}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 text-sm font-semibold text-white transition hover:bg-rose-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting !== null ? (
                  <>
                    <FiLoader size={16} className="animate-spin" />
                    در حال حذف...
                  </>
                ) : (
                  <>
                    <FiTrash2 size={16} />
                    حذف اطلاعیه
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation */}
      {bulkDeleteConfirm && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !bulkDeleting) {
              setBulkDeleteConfirm(false);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="bulk-delete-title"
            aria-describedby="bulk-delete-description"
            className="my-auto w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#111827] shadow-2xl shadow-black/40"
          >
            <div className="p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-rose-400/15 bg-rose-400/10 text-rose-400">
                  <FiTrash2 size={22} />
                </div>

                <div className="min-w-0">
                  <h2
                    id="bulk-delete-title"
                    className="text-base font-bold text-white"
                  >
                    حذف گروهی اطلاعیه‌ها
                  </h2>

                  <p className="mt-1 text-xs text-white/40">
                    تأیید نهایی عملیات حذف
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setBulkDeleteConfirm(false)}
                  disabled={bulkDeleting}
                  aria-label="بستن پنجره"
                  className="mr-auto flex size-8 shrink-0 items-center justify-center rounded-lg text-white/35 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
                >
                  <FiX size={17} />
                </button>
              </div>

              <p
                id="bulk-delete-description"
                className="text-sm leading-8 text-white/60"
              >
                آیا مطمئنی که می‌خواهی
                <span className="mx-1 font-bold text-rose-300">
                  {selectedIds.size} اطلاعیه
                </span>
                انتخاب‌شده را حذف کنی؟
              </p>

              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-400/[0.13] bg-rose-400/[0.045] p-3.5">
                <FiAlertCircle
                  size={16}
                  className="mt-0.5 shrink-0 text-rose-300"
                />

                <p className="text-xs leading-6 text-rose-200/75">
                  این عملیات برای هر اطلاعیه جداگانه اجرا می‌شود و قابل بازگشت
                  نیست.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 border-t border-white/[0.07] bg-white/[0.02] p-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setBulkDeleteConfirm(false)}
                disabled={bulkDeleting}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 text-sm text-white/65 transition hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-40"
              >
                انصراف
              </button>

              <button
                type="button"
                onClick={handleBulkDelete}
                disabled={bulkDeleting || selectedIds.size === 0}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {bulkDeleting ? (
                  <>
                    <FiLoader size={16} className="animate-spin" />
                    در حال حذف...
                  </>
                ) : (
                  <>
                    <FiTrash2 size={16} />
                    حذف {selectedIds.size} اطلاعیه
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
