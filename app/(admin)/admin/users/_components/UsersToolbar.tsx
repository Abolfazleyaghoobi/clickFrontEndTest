"use client";

import { Search, X } from "lucide-react";

import type { UserFilter } from "../_types/user.types";
import Select, { type SelectOption } from "./Select";

type Props = {
  search: string;
  filter: UserFilter;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: UserFilter) => void;
  counts: Record<UserFilter, number>;
};

export default function UsersToolbar({
  search,
  filter,
  onSearchChange,
  onFilterChange,
  counts,
}: Props) {
  const options: SelectOption<UserFilter>[] = [
    { value: "all", label: "همه کاربران", count: counts.all },
    { value: "active", label: "فعال", dot: "bg-emerald-500", count: counts.active },
    { value: "banned", label: "مسدود شده", dot: "bg-red-500", count: counts.banned },
  ];

  return (
    <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1">
        <Search
          size={16}
          aria-hidden
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="جستجوی نام، نام کاربری یا شماره..."
          aria-label="جستجوی کاربران"
          className="h-11 w-full rounded-xl border border-border bg-transparent pl-10 pr-10 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="پاک کردن جستجو"
            className="absolute left-1.5 top-1/2 flex size-9 -translate-y-1/2 touch-manipulation items-center justify-center rounded-lg text-muted transition hover:bg-white/[0.06] hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <Select
        label="فیلتر وضعیت کاربران"
        value={filter}
        options={options}
        onChange={onFilterChange}
        className="sm:w-52 sm:shrink-0"
      />
    </div>
  );
}
