"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  FiAlertCircle,
  FiCheck,
  FiCheckCircle,
  FiChevronDown,
  FiChevronUp,
  FiClock,
  FiEdit3,
  FiFileText,
  FiHeadphones,
  FiLoader,
  FiMessageSquare,
  FiPhone,
  FiRefreshCw,
  FiSearch,
  FiSend,
  FiUser,
  FiX,
} from "react-icons/fi";

import {
  conferencesService,
  resolveFileUrl,
} from "../_services/conferences.service";
import type {
  ConferenceReview,
  ConferenceStatus,
  ConferenceSubmission,
} from "../_types/conference.types";
import WaveSurferAudioPlayer from "./WaveSurferAudioPlayer";

type ReviewFilter = ConferenceStatus | "all";
type ReviewMode = "approve" | "revise";

const STATUS_INFO: Record<
  ConferenceStatus,
  { label: string; className: string; icon: ReactNode }
> = {
  pending: {
    label: "در انتظار بررسی",
    className: "border-amber-400/20 bg-amber-400/10 text-amber-300",
    icon: <FiClock />,
  },
  "needs-revision": {
    label: "نیازمند اصلاح",
    className: "border-rose-400/20 bg-rose-400/10 text-rose-300",
    icon: <FiEdit3 />,
  },
  approved: {
    label: "تأیید شده",
    className: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    icon: <FiCheckCircle />,
  },
};

const PANEL = "rounded-2xl border border-white/[0.07] bg-[#192943]";

const INPUT =
  "w-full rounded-xl border border-white/10 bg-[#101b32] px-3.5 py-2.5 text-base text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/10 sm:px-4 sm:py-3 sm:text-sm";

const SUB_PANEL = "rounded-xl border border-white/[0.06] bg-[#101b32]/60";

function formatDate(value?: string | Date | null): string {
  if (!value) return "تاریخ نامشخص";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "تاریخ نامشخص";

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getUserName(item: ConferenceSubmission): string {
  return item.user?.name || "کاربر ناشناس";
}

function getLatestReview(item: ConferenceSubmission): ConferenceReview | null {
  if (!item.reviews?.length) return null;

  return (
    [...item.reviews].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )[0] ?? null
  );
}

function getStatus(item: ConferenceSubmission): ConferenceStatus {
  return getLatestReview(item)?.status ?? "pending";
}

function getReviewScore(item: ConferenceSubmission): number | "" {
  return getLatestReview(item)?.rating ?? "";
}

function getFileName(url: string, fallback: string): string {
  const clean = url.split("?")[0] ?? "";
  const last = clean.split("/").filter(Boolean).pop();

  if (!last) return fallback;

  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

function Modal({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        dir="rtl"
        className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#192943] shadow-2xl shadow-black/40 sm:max-h-[90dvh] sm:max-w-lg sm:rounded-2xl"
      >
        {children}
      </div>
    </div>
  );
}

function ModalHeader({
  title,
  description,
  onClose,
  icon,
}: {
  title: string;
  description: string;
  onClose: () => void;
  icon: ReactNode;
}) {
  return (
    <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/[0.07] p-4 sm:gap-4 sm:p-6">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-lg text-blue-300 sm:size-11 sm:text-xl">
          {icon}
        </div>

        <div className="min-w-0">
          <h2 className="text-base font-bold text-white">{title}</h2>
          <p className="mt-1 text-xs leading-6 text-slate-400 sm:text-sm">
            {description}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="بستن پنجره"
        className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
      >
        <FiX size={19} />
      </button>
    </div>
  );
}

function ModalActions({
  onCancel,
  onConfirm,
  confirmText,
  loading,
  danger = false,
}: {
  onCancel: () => void;
  onConfirm: () => void;
  confirmText: string;
  loading: boolean;
  danger?: boolean;
}) {
  return (
    <div className="flex shrink-0 gap-3 border-t border-white/[0.07] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:justify-end sm:p-6">
      <button
        type="button"
        onClick={onCancel}
        disabled={loading}
        className="flex-1 rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-50 sm:flex-none"
      >
        انصراف
      </button>

      <button
        type="button"
        onClick={onConfirm}
        disabled={loading}
        className={`flex flex-[1.6] items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:px-5 ${
          danger
            ? "bg-rose-500 hover:bg-rose-400"
            : "bg-blue-600 hover:bg-blue-500"
        }`}
      >
        {loading ? (
          <FiLoader className="animate-spin" size={17} />
        ) : (
          <FiCheck size={17} />
        )}

        <span className="truncate">
          {loading ? "در حال ثبت..." : confirmText}
        </span>
      </button>
    </div>
  );
}

function ReviewDialog({
  item,
  mode,
  rating,
  loading,
  onClose,
  onConfirm,
}: {
  item: ConferenceSubmission;
  mode: ReviewMode;
  rating: number;
  loading: boolean;
  onClose: () => void;
  onConfirm: (message: string) => void;
}) {
  const isApprove = mode === "approve";
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const trimmed = message.trim();

    if (!isApprove && !trimmed) {
      setError("برای درخواست اصلاح، مشکل کنفرانس را توضیح بده.");
      return;
    }

    setError("");
    onConfirm(trimmed);
  };

  return (
    <Modal onClose={onClose}>
      <ModalHeader
        title={isApprove ? "تأیید کنفرانس" : "درخواست اصلاح کنفرانس"}
        description={
          isApprove
            ? "می‌توانی یک پیام اختیاری برای کاربر بفرستی."
            : "توضیح بده کاربر چه چیزی را باید اصلاح و دوباره ارسال کند."
        }
        icon={isApprove ? <FiCheckCircle /> : <FiAlertCircle />}
        onClose={onClose}
      />

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
        <div
          className={`rounded-xl border p-4 ${
            isApprove
              ? "border-emerald-400/15 bg-emerald-400/[0.06]"
              : "border-rose-400/15 bg-rose-400/[0.06]"
          }`}
        >
          <p
            className={`break-words text-sm font-semibold ${
              isApprove ? "text-emerald-200" : "text-rose-200"
            }`}
          >
            {isApprove ? "تأیید" : "درخواست اصلاح"} کنفرانس {getUserName(item)}
          </p>

          <p className="mt-2 text-xs leading-6 text-slate-400">
            نمره ثبت‌شده: {rating.toLocaleString("fa-IR")} از ۱۰
          </p>
        </div>

        <div>
          <label
            htmlFor="review-message"
            className="mb-2 block text-sm font-medium text-slate-200"
          >
            پیام به کاربر
            <span className="mr-2 text-xs font-normal text-slate-500">
              {isApprove ? "(اختیاری)" : "(الزامی)"}
            </span>
          </label>

          <textarea
            id="review-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={5}
            placeholder={
              isApprove
                ? "مثلاً: کنفرانس شما بررسی شد و مورد تأیید است."
                : "مثلاً: کیفیت صدا پایین است، لطفاً در محیط ساکت دوباره ضبط کن."
            }
            className={`${INPUT} resize-y`}
          />
        </div>

        {error && (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-300"
          >
            <FiAlertCircle size={16} className="shrink-0" />
            {error}
          </p>
        )}
      </div>

      <ModalActions
        onCancel={onClose}
        onConfirm={submit}
        confirmText={isApprove ? "تأیید کنفرانس" : "ثبت درخواست اصلاح"}
        loading={loading}
        danger={!isApprove}
      />
    </Modal>
  );
}

function ConferenceScorePicker({
  id,
  value,
  onChange,
}: {
  id: string;
  value: number | "";
  onChange: (value: number | "") => void;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#192943] px-4 py-3 text-right text-base text-white outline-none transition hover:border-blue-400/40 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:text-sm md:max-w-xs"
      >
        <span className={value === "" ? "text-slate-400" : "text-white"}>
          {value === ""
            ? "انتخاب نمره از ۱ تا ۱۰"
            : `${value.toLocaleString("fa-IR")} از ۱۰`}
        </span>

        <FiChevronDown
          size={16}
          className={`shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[130] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            dir="rtl"
            className="flex max-h-[min(78dvh,38rem)] w-full flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#192943] shadow-2xl shadow-black/40 sm:max-w-md sm:rounded-2xl"
          >
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/[0.07] p-4 sm:p-5">
              <div>
                <h3
                  id={`${id}-title`}
                  className="text-base font-bold text-white"
                >
                  نمره ارزیابی کنفرانس
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-400">
                  نمره را از ۱ تا ۱۰ انتخاب کن.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="بستن انتخاب نمره"
                className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="min-h-0 overflow-y-auto p-4 sm:p-5">
              <div className="grid grid-cols-2 gap-2">
                {Array.from({ length: 10 }, (_, index) => index + 1).map(
                  (score) => (
                    <button
                      key={score}
                      type="button"
                      aria-pressed={value === score}
                      onClick={() => {
                        onChange(score);
                        setOpen(false);
                      }}
                      className={`flex min-h-12 items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                        value === score
                          ? score >= 7
                            ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-200"
                            : "border-rose-400/50 bg-rose-400/15 text-rose-200"
                          : "border-white/10 bg-[#101b32] text-slate-200 hover:border-blue-400/40 hover:bg-blue-500/10"
                      }`}
                    >
                      <span>{score.toLocaleString("fa-IR")} از ۱۰</span>

                      {value === score && (
                        <FiCheck size={16} className="shrink-0" />
                      )}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="shrink-0 border-t border-white/[0.07] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
              >
                بستن
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

export default function ConferenceAdminClient() {
  const [items, setItems] = useState<ConferenceSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReviewFilter>("all");
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [reviewTarget, setReviewTarget] = useState<{
    item: ConferenceSubmission;
    mode: ReviewMode;
  } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [conferenceScores, setConferenceScores] = useState<
    Record<string, number | "">
  >({});

  const loadConferences = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setItems(await conferencesService.list());
    } catch (err: unknown) {
      console.error("Failed to load conferences:", err);

      setError(
        err instanceof Error && err.message
          ? err.message
          : "دریافت کنفرانس‌ها با خطا مواجه شد.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    Promise.resolve()
      .then(() => conferencesService.list())
      .then((result) => {
        if (cancelled) return;
        setItems(result);
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        console.error("Failed to load conferences:", err);

        setError(
          err instanceof Error && err.message
            ? err.message
            : "دریافت کنفرانس‌ها با خطا مواجه شد.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const getScore = (item: ConferenceSubmission): number | "" => {
    const picked = conferenceScores[item.id];

    if (picked !== undefined) return picked;

    return getReviewScore(item);
  };

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      if (statusFilter !== "all" && getStatus(item) !== statusFilter) {
        return false;
      }

      if (!query) return true;

      const searchable = [
        item.user?.name,
        item.user?.phone,
        item.id,
        ...(item.reviews ?? []).flatMap((review) => [
          review.nameAdmin,
          review.adminMessage,
          review.status,
        ]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [items, search, statusFilter]);

  const counts = useMemo(
    () => ({
      all: items.length,
      pending: items.filter((item) => getStatus(item) === "pending").length,
      "needs-revision": items.filter(
        (item) => getStatus(item) === "needs-revision",
      ).length,
      approved: items.filter((item) => getStatus(item) === "approved").length,
    }),
    [items],
  );

  const toggleExpanded = (id: string) => {
    setExpandedIds((current) =>
      current.includes(id)
        ? current.filter((itemId) => itemId !== id)
        : [...current, id],
    );
  };

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  };

  const submitReview = async (message: string) => {
    if (!reviewTarget) return;

    const { item, mode } = reviewTarget;
    const isApprove = mode === "approve";
    const score = getScore(item);

    if (typeof score !== "number") {
      showNotice("ابتدا نمره را انتخاب کن.");
      return;
    }

    if (isApprove && (score < 7 || score > 10)) {
      showNotice("برای تأیید، نمره باید بین ۷ تا ۱۰ باشد.");
      return;
    }

    if (!isApprove && (score < 1 || score > 6)) {
      showNotice("برای درخواست اصلاح، نمره باید بین ۱ تا ۶ باشد.");
      return;
    }

    setActionLoading(true);

    try {
      await conferencesService.review(item.id, {
        rating: score,
        status: isApprove ? "approved" : "needs-revision",
        adminMessage: message,
      });

      // دریافت دوباره اطلاعات؛ چون بررسی جدید در آرایه reviews ذخیره می‌شود.
      try {
        const refreshedItems = await conferencesService.list();
        setItems(refreshedItems);
      } catch (refreshError) {
        console.error("Failed to refresh conferences:", refreshError);
      }

      setConferenceScores((current) => {
        const next = { ...current };
        delete next[item.id];
        return next;
      });

      setReviewTarget(null);

      showNotice(
        isApprove
          ? "کنفرانس با موفقیت تأیید شد."
          : "درخواست اصلاح برای کاربر ثبت شد.",
      );
    } catch (err: unknown) {
      console.error("Failed to review conference:", err);

      showNotice(
        err instanceof Error && err.message
          ? err.message
          : "ثبت نتیجه بررسی انجام نشد. دوباره تلاش کن.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const hasActiveFilters = search !== "" || statusFilter !== "all";

  const stats: Array<{
    key: ReviewFilter;
    label: string;
    value: number;
    icon: ReactNode;
    color: string;
    bg: string;
  }> = [
    {
      key: "all",
      label: "همه کنفرانس‌ها",
      value: counts.all,
      icon: <FiFileText />,
      color: "text-blue-300",
      bg: "bg-blue-400/10",
    },
    {
      key: "pending",
      label: "در انتظار بررسی",
      value: counts.pending,
      icon: <FiClock />,
      color: "text-amber-300",
      bg: "bg-amber-400/10",
    },
    {
      key: "needs-revision",
      label: "نیازمند اصلاح",
      value: counts["needs-revision"],
      icon: <FiEdit3 />,
      color: "text-rose-300",
      bg: "bg-rose-400/10",
    },
    {
      key: "approved",
      label: "تأیید شده",
      value: counts.approved,
      icon: <FiCheckCircle />,
      color: "text-emerald-300",
      bg: "bg-emerald-400/10",
    },
  ];

  return (
    <div
      className="min-h-dvh overflow-x-hidden p-3 text-slate-100 sm:p-6 lg:p-8"
      dir="rtl"
    >
      <div className="mx-auto max-w-7xl space-y-4 sm:space-y-6">
        {/* Header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-blue-300 sm:mb-3">
              <FiHeadphones size={16} />

              <Link href="/admin" className="hover:text-blue-400">
                پنل مدیریت
              </Link>

              <span className="text-slate-600">/</span>
              <span>بررسی ارسال‌ها</span>
            </div>

            <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-3xl">
              کنفرانس‌های ارسالی
            </h1>

            <p className="mt-1.5 text-[13px] leading-6 text-slate-400 sm:mt-2 sm:text-sm">
              فایل‌های صوتی کاربران را گوش بده، نمره بده و نتیجه بررسی را ثبت
              کن.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadConferences()}
            disabled={loading}
            className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#192943] px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-[#223754] disabled:opacity-50 sm:w-auto sm:py-3"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} size={16} />
            بروزرسانی
          </button>
        </header>

        {/* Stats */}
        <section className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {stats.map((stat) => (
            <button
              key={stat.key}
              type="button"
              onClick={() => setStatusFilter(stat.key)}
              className={`${PANEL} min-w-0 p-3 text-right transition first:col-span-2 hover:border-white/15 sm:p-4 lg:first:col-span-1 ${
                statusFilter === stat.key ? "ring-1 ring-blue-500/50" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-10 ${stat.bg} ${stat.color}`}
                >
                  {stat.icon}
                </span>

                <span className="text-xl font-bold tabular-nums text-white sm:text-2xl">
                  {stat.value.toLocaleString("fa-IR")}
                </span>
              </div>

              <p className="mt-3 truncate text-[11px] text-slate-400 sm:mt-4 sm:text-sm">
                {stat.label}
              </p>
            </button>
          ))}
        </section>

        {/* Filters */}
        <section className={`${PANEL} p-3 sm:p-5`}>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
            <div className="relative min-w-0 flex-1">
              <FiSearch
                size={18}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="جست‌وجوی نام یا شماره کاربر..."
                className={`${INPUT} pr-10`}
              />
            </div>

            <div className="relative w-full sm:w-52 sm:shrink-0">
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as ReviewFilter)
                }
                className="w-full cursor-pointer appearance-none rounded-xl border border-white/[0.07] bg-[#101b32] py-2.5 pl-10 pr-4 text-base text-slate-200 outline-none transition focus:border-blue-500 sm:py-3 sm:text-sm"
              >
                <option value="all">همه کنفرانس‌ها</option>
                <option value="pending">در انتظار بررسی</option>
                <option value="needs-revision">نیازمند اصلاح</option>
                <option value="approved">تأیید شده</option>
              </select>

              <FiChevronDown
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="flex flex-col gap-3 rounded-2xl border border-rose-400/20 bg-rose-400/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <p className="flex items-center gap-2 text-sm text-rose-300">
              <FiAlertCircle size={18} className="shrink-0" />
              {error}
            </p>

            <button
              type="button"
              onClick={() => void loadConferences()}
              className="rounded-lg bg-rose-400/10 px-4 py-2 text-sm text-rose-200 hover:bg-rose-400/15"
            >
              تلاش مجدد
            </button>
          </div>
        )}

        {loading ? (
          <div
            className={`${PANEL} flex min-h-56 flex-col items-center justify-center gap-4 p-8 sm:min-h-64`}
          >
            <FiLoader className="animate-spin text-3xl text-blue-400" />
            <p className="text-sm text-slate-400">
              در حال دریافت کنفرانس‌ها...
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div
            className={`${PANEL} flex min-h-56 flex-col items-center justify-center px-5 py-10 text-center sm:min-h-64 sm:px-6 sm:py-12`}
          >
            <span className="flex size-14 items-center justify-center rounded-2xl bg-blue-500/10 text-2xl text-blue-300 sm:size-16 sm:text-3xl">
              <FiHeadphones />
            </span>

            <h2 className="mt-4 text-base font-bold text-white sm:mt-5">
              کنفرانسی پیدا نشد
            </h2>

            <p className="mt-2 max-w-sm text-[13px] leading-6 text-slate-400 sm:text-sm">
              {hasActiveFilters
                ? "عبارت جست‌وجو یا فیلتر انتخاب‌شده را تغییر بده."
                : "هنوز کنفرانسی برای بررسی ثبت نشده است."}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
                className="mt-4 rounded-xl bg-blue-600/10 px-4 py-2.5 text-sm font-semibold text-blue-300 hover:bg-blue-600/20"
              >
                پاک کردن فیلترها
              </button>
            )}
          </div>
        ) : (
          <section className="space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between gap-3 px-1">
              <p className="text-sm text-slate-400">
                {filteredItems.length.toLocaleString("fa-IR")} کنفرانس
              </p>

              <p className="hidden text-xs text-slate-500 sm:block">
                برای مشاهده جزئیات روی هر مورد بزن
              </p>
            </div>

            {filteredItems.map((item) => {
              const id = item.id;
              const expanded = expandedIds.includes(id);
              const latestReview = getLatestReview(item);
              const status = getStatus(item);
              const statusInfo = STATUS_INFO[status];
              const audioUrl = resolveFileUrl(item.url);
              const filename = getFileName(item.url, `conference-${id}.webm`);
              const score = getScore(item);
              const hasScore = typeof score === "number";
              const canApprove = hasScore && score >= 7 && score <= 10;
              const canRevise = hasScore && score >= 1 && score <= 6;
              const previousReviews = [...(item.reviews ?? [])]
                .filter((review) => review.id !== latestReview?.id)
                .sort(
                  (a, b) =>
                    new Date(b.created_at).getTime() -
                    new Date(a.created_at).getTime(),
                );

              return (
                <article
                  key={id}
                  className={`${PANEL} overflow-hidden transition hover:border-white/10`}
                >
                  {/* Row header */}
                  <button
                    type="button"
                    onClick={() => toggleExpanded(id)}
                    aria-expanded={expanded}
                    className="flex w-full items-center gap-3 p-3 text-right sm:gap-4 sm:p-5"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/10 bg-blue-500/10 text-base text-blue-300 sm:size-12 sm:text-lg">
                      <FiHeadphones />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                        <h2 className="min-w-0 max-w-full truncate text-sm font-bold text-white sm:text-base">
                          {getUserName(item)}
                        </h2>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-xs ${statusInfo.className}`}
                        >
                          {statusInfo.icon}
                          {statusInfo.label}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400 sm:mt-2 sm:gap-x-3 sm:text-xs">
                        {item.user?.phone && (
                          <>
                            <span dir="ltr" className="max-w-full truncate">
                              {item.user.phone}
                            </span>
                            <span className="text-slate-600">•</span>
                          </>
                        )}

                        <span>{formatDate(item.created_at)}</span>
                      </div>
                    </div>

                    {latestReview && (
                      <span
                        className={`hidden shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold md:inline-flex ${
                          latestReview.rating >= 7
                            ? "bg-emerald-400/10 text-emerald-300"
                            : "bg-rose-400/10 text-rose-300"
                        }`}
                      >
                        {latestReview.rating.toLocaleString("fa-IR")} از ۱۰
                      </span>
                    )}

                    <span className="shrink-0 rounded-lg bg-white/[0.04] p-1.5 text-slate-400 sm:p-2">
                      {expanded ? (
                        <FiChevronUp size={18} />
                      ) : (
                        <FiChevronDown size={18} />
                      )}
                    </span>
                  </button>

                  {/* Expanded content */}
                  {expanded && (
                    <div className="space-y-4 border-t border-white/[0.07] p-3 sm:space-y-5 sm:p-5">
                      {/* User info */}
                      <div className={`${SUB_PANEL} p-3.5 sm:p-4`}>
                        <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                          <FiUser className="text-blue-300" />
                          اطلاعات کاربر
                        </h3>

                        <div className="mt-3 space-y-3 text-sm sm:mt-4">
                          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-0.5">
                            <span className="text-slate-500">نام</span>
                            <span className="min-w-0 break-words text-left text-slate-200">
                              {getUserName(item)}
                            </span>
                          </div>

                          {item.user?.phone && (
                            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-0.5">
                              <span className="flex items-center gap-1.5 text-slate-500">
                                <FiPhone size={13} />
                                شماره تماس
                              </span>

                              <span
                                dir="ltr"
                                className="min-w-0 break-all text-left text-slate-300"
                              >
                                {item.user.phone}
                              </span>
                            </div>
                          )}

                          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-0.5">
                            <span className="text-slate-500">تاریخ ارسال</span>
                            <span className="text-left text-slate-300">
                              {formatDate(item.created_at)}
                            </span>
                          </div>

                          {item.user?.role && (
                            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-0.5">
                              <span className="text-slate-500">نقش کاربر</span>
                              <span className="text-left text-slate-300">
                                {item.user.role}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Audio */}
                      <section className="min-w-0 space-y-4">
                        <div className="flex items-center gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-500/10 text-blue-300">
                            <FiHeadphones size={19} />
                          </span>

                          <div>
                            <h3 className="text-sm font-bold text-white sm:text-base">
                              فایل صوتی کنفرانس
                            </h3>

                            <p className="mt-1 text-xs text-slate-400">
                              فایل ارسالی کاربر را گوش کن.
                            </p>
                          </div>
                        </div>

                        <article className="min-w-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101b32]/70">
                          <div className="min-w-0 border-b border-white/[0.06] p-3.5 sm:p-4">
                            <p
                              dir="ltr"
                              title={filename}
                              className="break-all text-right text-sm font-semibold leading-6 text-slate-100"
                            >
                              {filename}
                            </p>
                          </div>

                          <div className="min-w-0 p-3 sm:p-4">
                            {audioUrl ? (
                              <div className="w-full min-w-0 overflow-hidden rounded-xl border border-white/[0.06] bg-[#0b1528] p-2 sm:p-3">
                                <WaveSurferAudioPlayer
                                  src={audioUrl}
                                  fileName={filename}
                                />
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 rounded-xl border border-rose-400/15 bg-rose-400/[0.05] p-3 text-xs leading-6 text-rose-300">
                                <FiAlertCircle size={16} className="shrink-0" />
                                آدرس این فایل صوتی موجود نیست.
                              </div>
                            )}
                          </div>
                        </article>
                      </section>

                      {/* Latest review */}
                      {latestReview && (
                        <div className={`${SUB_PANEL} p-3.5 sm:p-4`}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                              <FiMessageSquare className="text-blue-300" />
                              آخرین نتیجه بررسی
                            </h3>

                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                                STATUS_INFO[latestReview.status].className
                              }`}
                            >
                              {STATUS_INFO[latestReview.status].icon}
                              {STATUS_INFO[latestReview.status].label}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                            <span>
                              بررسی توسط:{" "}
                              <span className="font-semibold text-slate-200">
                                {latestReview.nameAdmin || "نامشخص"}
                              </span>
                            </span>

                            <span>{formatDate(latestReview.created_at)}</span>
                          </div>

                          <p
                            className={`mt-3 inline-flex items-center rounded-lg px-3 py-2 text-sm font-bold ${
                              latestReview.rating >= 7
                                ? "bg-emerald-400/10 text-emerald-300"
                                : "bg-rose-400/10 text-rose-300"
                            }`}
                          >
                            نمره ارزیابی:{" "}
                            {latestReview.rating.toLocaleString("fa-IR")} از ۱۰
                          </p>

                          {latestReview.adminMessage && (
                            <p className="mt-3 whitespace-pre-wrap break-words text-[13px] leading-7 text-slate-300 sm:text-sm">
                              {latestReview.adminMessage}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Previous review history */}
                      {previousReviews.length > 0 && (
                        <details
                          className={`${SUB_PANEL} group overflow-hidden`}
                        >
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-3.5 sm:p-4">
                            <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-white">
                              <FiClock className="shrink-0 text-blue-300" />
                              تاریخچه بررسی‌ها
                              <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs font-medium text-slate-400">
                                {previousReviews.length.toLocaleString("fa-IR")}
                              </span>
                            </span>

                            <FiChevronDown className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                          </summary>

                          <div className="space-y-3 border-t border-white/[0.06] p-3.5 sm:p-4">
                            {previousReviews.map((review) => (
                              <div
                                key={review.id}
                                className="rounded-xl border border-white/[0.06] bg-[#0b1528]/70 p-3 sm:p-4"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-slate-200">
                                    {review.nameAdmin || "نامشخص"}
                                  </span>

                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold ${
                                      STATUS_INFO[review.status].className
                                    }`}
                                  >
                                    {STATUS_INFO[review.status].icon}
                                    {STATUS_INFO[review.status].label}
                                  </span>
                                </div>

                                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                                  <span>
                                    نمره:{" "}
                                    {review.rating.toLocaleString("fa-IR")} از
                                    ۱۰
                                  </span>

                                  <span>{formatDate(review.created_at)}</span>
                                </div>

                                {review.adminMessage && (
                                  <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-6 text-slate-400">
                                    {review.adminMessage}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </details>
                      )}

                      {/* Score + actions */}
                      <div className="rounded-2xl border border-white/[0.08] bg-[#101b32]/70 p-3 sm:p-4 lg:p-5">
                        <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.9fr)] lg:items-start lg:gap-6">
                          {/* Score */}
                          <div className="min-w-0">
                            <label
                              htmlFor={`conference-score-${id}`}
                              className="mb-3 block text-sm font-bold text-white"
                            >
                              نمره ارزیابی کنفرانس
                            </label>

                            <div className="min-w-0 max-w-full [&_svg]:max-w-full">
                              <ConferenceScorePicker
                                id={`conference-score-${id}`}
                                value={score}
                                onChange={(value) => {
                                  setConferenceScores((current) => ({
                                    ...current,
                                    [id]: value,
                                  }));
                                }}
                              />
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="grid min-w-0 grid-cols-2 items-start gap-2 self-end sm:gap-3 lg:pt-0">
                            <button
                              type="button"
                              onClick={() =>
                                setReviewTarget({ item, mode: "revise" })
                              }
                              disabled={actionLoading || !canRevise}
                              className="flex h-11 min-w-0 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-2 text-xs font-semibold text-rose-300 transition-colors hover:border-rose-400/40 hover:bg-rose-400/10 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:h-12 sm:gap-2 sm:px-3 sm:text-sm"
                            >
                              <FiEdit3 size={17} className="shrink-0" />
                              <span className="min-w-0 text-center leading-5">
                                نیازمند اصلاح
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setReviewTarget({ item, mode: "approve" })
                              }
                              disabled={actionLoading || !canApprove}
                              className="flex h-11 min-w-0 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-2 text-xs font-bold text-[#06251b] transition-colors hover:bg-emerald-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 sm:h-12 sm:gap-2 sm:px-3 sm:text-sm"
                            >
                              <FiCheckCircle size={17} className="shrink-0" />
                              <span className="min-w-0 text-center leading-5">
                                تأیید کنفرانس
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </div>

      {/* Toast */}
      {notice && (
        <div
          role="status"
          className="fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[120] mx-auto flex max-w-md items-center gap-3 rounded-xl border border-white/10 bg-[#192943] px-4 py-3.5 text-sm text-slate-100 shadow-2xl shadow-black/30 sm:inset-x-6 sm:bottom-6"
        >
          <FiSend className="shrink-0 text-blue-300" />
          <span className="min-w-0">{notice}</span>
        </div>
      )}

      {reviewTarget && (
        <ReviewDialog
          item={reviewTarget.item}
          mode={reviewTarget.mode}
          rating={(() => {
            const value = getScore(reviewTarget.item);
            return typeof value === "number" ? value : 0;
          })()}
          loading={actionLoading}
          onClose={() => {
            if (!actionLoading) setReviewTarget(null);
          }}
          onConfirm={submitReview}
        />
      )}
    </div>
  );
}
