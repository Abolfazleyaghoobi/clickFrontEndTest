"use client";

import { useMemo, useState } from "react";
import { LuCheck } from "react-icons/lu";
import type { Permission } from "../_types/roles.types";
import { formatNumber, matchesName } from "../_utils/roles";
import SearchInput from "./SearchInput";

interface Props {
  permissions: Permission[];
  selected: string[];
  onChange: (ids: string[]) => void;
}

export default function PermissionPicker({
  permissions,
  selected,
  onChange,
}: Props) {
  const [query, setQuery] = useState("");

  const visible = useMemo(
    () => permissions.filter((p) => matchesName(p, query)),
    [permissions, query],
  );

  const selectedSet = useMemo(() => new Set(selected), [selected]);

  function toggle(id: string) {
    onChange(
      selectedSet.has(id) ? selected.filter((x) => x !== id) : [...selected, id],
    );
  }

  function selectVisible() {
    onChange(Array.from(new Set([...selected, ...visible.map((p) => p.id)])));
  }

  if (permissions.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs leading-6 text-muted">
        هنوز دسترسی‌ای ساخته نشده است. اول از تب «دسترسی‌ها» دسترسی بسازید.
      </p>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="جستجوی دسترسی..."
        />
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-muted">
          {formatNumber(selected.length)} از {formatNumber(permissions.length)} انتخاب شده
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={selectVisible}
            className="h-9 touch-manipulation rounded-lg px-2.5 font-semibold text-blue transition hover:bg-blue/10"
          >
            انتخاب همه
          </button>
          <button
            type="button"
            onClick={() => onChange([])}
            disabled={selected.length === 0}
            className="h-9 touch-manipulation rounded-lg px-2.5 font-semibold text-muted transition hover:bg-black/5 disabled:opacity-40 dark:hover:bg-white/10"
          >
            پاک کردن
          </button>
        </div>
      </div>

      <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-border p-1.5">
        {visible.length === 0 ? (
          <p className="p-4 text-center text-xs text-muted">
            دسترسی‌ای با این نام پیدا نشد.
          </p>
        ) : (
          visible.map((p) => {
            const on = selectedSet.has(p.id);
            return (
              <button
                key={p.id}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => toggle(p.id)}
                className={`flex min-h-11 w-full touch-manipulation items-center gap-2.5 rounded-lg px-3 text-right text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                  on
                    ? "bg-blue/10 font-bold text-blue"
                    : "text-foreground hover:bg-black/5 dark:hover:bg-white/10"
                }`}
              >
                <span
                  aria-hidden
                  className={`inline-flex size-5 shrink-0 items-center justify-center rounded-md border ${
                    on ? "border-blue bg-blue text-white" : "border-border"
                  }`}
                >
                  {on && <LuCheck className="size-3.5" />}
                </span>
                <span dir="ltr" className="min-w-0 flex-1 truncate text-right">
                  {p.name}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
