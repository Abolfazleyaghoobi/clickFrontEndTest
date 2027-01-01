"use client";

import { FiMessageCircle, FiMessageSquare } from "react-icons/fi";
import type { SupportFilter } from "../_types/admin-support.types";

interface Props {
  value: SupportFilter;
  onChange: (value: SupportFilter) => void;
  unreadCount: number;
}

export default function SupportFilters({
  value,
  onChange,
  unreadCount,
}: Props) {
  const filters = [
    {
      id: "all" as const,
      label: "همه گفتگوها",
      icon: FiMessageSquare,
    },
    {
      id: "unread" as const,
      label: "خوانده‌نشده",
      icon: FiMessageCircle,
    },
  ];

  return (
    <div className="flex gap-2">
      {filters.map((filter) => {
        const Icon = filter.icon;
        const active = value === filter.id;

        return (
          <button
            key={filter.id}
            type="button"
            onClick={() => onChange(filter.id)}
            className={`
              flex flex-1 cursor-pointer items-center justify-center gap-2
              rounded-[9px] px-2 py-2.5 text-xs font-medium
              transition-all duration-200
              ${
                active
                  ? "bg-sky-400/15 text-sky-300 ring-1 ring-inset ring-sky-400/20"
                  : "bg-white/[0.035] text-slate-400 hover:bg-white/[0.07] hover:text-white"
              }
            `}
          >
            <Icon size={15} />
            {filter.label}

            {filter.id === "unread" && unreadCount > 0 && (
              <span className="rounded-full bg-sky-500/20 px-1.5 py-0.5 text-[10px] text-sky-300">
                {unreadCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
