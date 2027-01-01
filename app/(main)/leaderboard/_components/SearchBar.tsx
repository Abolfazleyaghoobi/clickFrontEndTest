"use client";

import { Search } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="relative mb-5">
      <Search
        size={18}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
      />

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="جست‌وجوی کاربر با یوزرنیم..."
        className="h-12 w-full rounded-xl border border-border bg-white/[0.03] pr-11 pl-4 text-sm text-white outline-none transition-colors placeholder:text-muted focus:border-blue"
      />
    </div>
  );
}
