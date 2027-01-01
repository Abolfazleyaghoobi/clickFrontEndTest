"use client";

import { useEffect, useRef, useState } from "react";
import type {
  AdminSupportConversation,
  SupportChatFilter,
} from "../_types/admin-support.types";
import ConversationCard from "./ConversationCard";

interface Props {
  conversations: AdminSupportConversation[];
  filter: SupportChatFilter;
  onFilterChange: (filter: SupportChatFilter) => void;
  onSelect: (id: string) => void;
  query: string;
  onQueryChange: (value: string) => void;
  counts: { all: number; unread: number };
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export default function ConversationList({
  conversations,
  filter,
  onFilterChange,
  onSelect,
  query,
  onQueryChange,
  counts,
  loading,
  error,
  onRetry,
}: Props) {
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!filterRef.current?.contains(event.target as Node)) {
        setFilterOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFilterOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const filterOptions = [
    { id: "all" as const, label: "همه گفتگوها", count: counts.all },
    { id: "unread" as const, label: "خوانده‌نشده‌ها", count: counts.unread },
  ];

  return (
    <section
      dir="rtl"
      className="flex w-full min-w-0 flex-col gap-6 px-4 pb-8 pt-6 sm:px-6 sm:pt-8 lg:h-full lg:min-h-0 lg:gap-6 lg:overflow-hidden lg:px-7 lg:pb-6 lg:pt-7"
    >
      {/* Page heading */}
      <header className="flex min-w-0 flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h1 className="text-[25px] font-extrabold leading-[1.5] tracking-tight text-white sm:text-[30px]">
            گفتگوهای پشتیبانی
          </h1>

          <p className="mt-1.5 text-[12px] leading-6 text-slate-400 sm:text-[13px]">
            گفتگوهای کاربران را مدیریت کنید و به پیام‌های آن‌ها پاسخ دهید.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:min-w-[260px]">
          <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#101e32] px-3 py-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300">
              <svg viewBox="0 0 24 24" fill="none" className="size-5">
                <path
                  d="M4 5.8A2.8 2.8 0 0 1 6.8 3h10.4A2.8 2.8 0 0 1 20 5.8v7.4a2.8 2.8 0 0 1-2.8 2.8H9l-5 4V5.8Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <div className="min-w-0">
              <p className="text-lg font-extrabold leading-none text-white tabular-nums">
                {loading ? "—" : counts.all}
              </p>
              <p className="mt-1.5 whitespace-nowrap text-[10px] text-slate-400">
                همه گفتگوها
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-sky-400/15 bg-sky-400/[0.055] px-3 py-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300">
              <svg viewBox="0 0 24 24" fill="none" className="size-5">
                <path
                  d="M12 3a7 7 0 0 0-7 7v4l-2 3h18l-2-3v-4a7 7 0 0 0-7-7Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.5 20h5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>

            <div className="min-w-0">
              <p className="text-lg font-extrabold leading-none text-sky-300 tabular-nums">
                {loading ? "—" : counts.unread}
              </p>
              <p className="mt-1.5 whitespace-nowrap text-[10px] text-slate-400">
                خوانده‌نشده
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Search and filters */}
      <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-white/[0.06] bg-[#0e1a2d] p-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="pointer-events-none absolute right-4 top-1/2 size-[18px] -translate-y-1/2 text-slate-500"
          >
            <circle
              cx="10.8"
              cy="10.8"
              r="6.8"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path
              d="m16 16 4.2 4.2"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>

          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="جست‌وجوی نام، نام کاربری یا پیام..."
            className="h-12 w-full rounded-xl border border-white/[0.055] bg-[#111f34] pr-11 pl-4 text-[12px] text-white outline-none transition placeholder:text-slate-500 hover:border-white/10 focus:border-sky-400/40 focus:bg-[#14243b]"
          />
        </div>

        <div ref={filterRef} className="relative z-20 shrink-0 sm:w-[210px]">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen((current) => !current)}
            className={`
              flex h-12 w-full cursor-pointer items-center justify-between
              gap-3 rounded-xl border px-4 text-[12px] font-semibold
              outline-none transition-all duration-200
              ${
                filterOpen
                  ? "border-sky-400/35 bg-[#172942] text-white"
                  : "border-white/[0.055] bg-[#111f34] text-slate-200 hover:border-sky-400/25 hover:bg-[#14243b]"
              }
            `}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="size-[17px] shrink-0 text-sky-300"
              >
                <path
                  d="M4 6h16M7 12h10m-7 6h4"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              <span className="truncate">
                {filterOptions.find((option) => option.id === filter)?.label}
              </span>
              <span className="rounded-md bg-sky-400/10 px-1.5 py-1 text-[10px] tabular-nums text-sky-300">
                {filterOptions.find((option) => option.id === filter)?.count}
              </span>
            </span>

            <svg
              viewBox="0 0 24 24"
              fill="none"
              className={`size-4 shrink-0 text-slate-500 transition-transform duration-200 ${filterOpen ? "rotate-180" : ""}`}
            >
              <path
                d="m7 10 5 5 5-5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {filterOpen && (
            <div
              role="listbox"
              aria-label="فیلتر گفتگوها"
              className="absolute right-0 top-[calc(100%+9px)] z-50 w-full overflow-hidden rounded-xl border border-white/[0.09] bg-[#111f34] p-1.5 shadow-[0_16px_45px_rgba(0,0,0,0.4)] animate-in fade-in slide-in-from-top-2 duration-150"
            >
              {filterOptions.map((option) => {
                const selected = filter === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onFilterChange(option.id);
                      setFilterOpen(false);
                    }}
                    className={`
                      flex w-full cursor-pointer items-center justify-between
                      gap-3 rounded-lg px-3 py-3 text-right text-[12px]
                      transition-colors duration-150
                      ${
                        selected
                          ? "bg-sky-400/[0.11] text-sky-300"
                          : "text-slate-300 hover:bg-white/[0.055] hover:text-white"
                      }
                    `}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`size-1.5 rounded-full ${selected ? "bg-sky-400" : "bg-slate-600"}`}
                      />
                      {option.label}
                    </span>

                    <span className="flex items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-1 text-[10px] tabular-nums ${selected ? "bg-sky-400/15 text-sky-300" : "bg-white/[0.05] text-slate-400"}`}
                      >
                        {option.count}
                      </span>
                      {selected && (
                        <svg viewBox="0 0 24 24" fill="none" className="size-4">
                          <path
                            d="m5 12 4 4L19 6"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Conversation list */}
      <div className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:flex-1 lg:overflow-hidden">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[13px] font-bold text-slate-200">
            فهرست گفتگوها
          </h2>

          <span className="text-[10px] text-slate-500">
            {loading ? "در حال دریافت..." : `${conversations.length} گفتگو`}
          </span>
        </div>

        {error ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center gap-4 rounded-2xl border border-red-400/15 bg-red-400/[0.035] p-8 text-center">
            <p className="text-sm text-red-300">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="cursor-pointer rounded-xl border border-red-400/20 px-5 py-2.5 text-xs text-red-200 transition hover:bg-red-400/10"
            >
              تلاش دوباره
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pb-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-[112px] animate-pulse rounded-2xl border border-white/[0.05] bg-[#111f34]"
              />
            ))}
          </div>
        ) : conversations.length > 0 ? (
          <div className="grid w-full grid-cols-1 content-start gap-3 md:grid-cols-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:pb-3 lg:pl-1">
            {conversations.map((conversation) => (
              <ConversationCard
                key={conversation.id}
                conversation={conversation}
                onClick={() => onSelect(conversation.id)}
              />
            ))}
          </div>
        ) : (
          <div className="flex min-h-[250px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/[0.09] bg-[#0e1a2d]/60 px-5 py-12 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-sky-400/[0.08] text-sky-300">
              <svg viewBox="0 0 24 24" fill="none" className="size-7">
                <path
                  d="M4 5.8A2.8 2.8 0 0 1 6.8 3h10.4A2.8 2.8 0 0 1 20 5.8v7.4a2.8 2.8 0 0 1-2.8 2.8H9l-5 4V5.8Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <p className="text-sm font-bold text-white">
              {query.trim()
                ? "گفتگویی با این مشخصات پیدا نشد"
                : filter === "unread"
                  ? "گفتگوی خوانده‌نشده‌ای وجود ندارد"
                  : "هنوز گفتگویی ثبت نشده است"}
            </p>

            <p className="text-xs text-slate-500">
              {query.trim()
                ? "عبارت جست‌وجو را تغییر دهید."
                : "گفتگوهای پشتیبانی در این قسمت نمایش داده می‌شوند."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
