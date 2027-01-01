"use client";

import { useMemo, useState } from "react";
import { LuCheck, LuSearch } from "react-icons/lu";
import { addMentor } from "../_services/admins.service";
import type { CandidateUser, Mentor, RoleInfo } from "../_types/admin.types";
import { matchesCandidate } from "../_utils/admins";
import FormError from "./FormError";
import Modal from "./Modal";
import RolePicker from "./RolePicker";

interface Props {
  candidates: CandidateUser[];
  roles: RoleInfo[];
  onClose: () => void;
  onDone: (mentor: Mentor, password: string | null) => void;
}

export default function AddAdminModal({
  candidates,
  roles,
  onClose,
  onDone,
}: Props) {
  const [query, setQuery] = useState("");
  const [userId, setUserId] = useState("");
  const [roleId, setRoleId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const visible = useMemo(
    () => candidates.filter((u) => matchesCandidate(u, query)).slice(0, 50),
    [candidates, query],
  );

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();

    if (!userId) return setError("یک کاربر را انتخاب کنید.");

    setBusy(true);
    setError(null);

    try {
      const { mentor, password } = await addMentor({ userId, roleId });
      onDone(mentor, password);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "افزودن ادمین ناموفق بود.");
      setBusy(false);
    }
  }

  return (
    <Modal title="افزودن ادمین" onClose={onClose} busy={busy} wide>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <span className="mb-2 block text-xs font-semibold text-muted">
            انتخاب کاربر
          </span>

          <div className="relative">
            <LuSearch
              aria-hidden
              className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی نام کاربری یا شماره..."
              className="h-11 w-full rounded-xl border border-border bg-transparent pl-3 pr-10 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            />
          </div>

          <div
            role="radiogroup"
            className="mt-2 max-h-52 space-y-1.5 overflow-y-auto rounded-xl border border-border p-1.5"
          >
            {visible.length === 0 ? (
              <p className="p-4 text-center text-xs text-muted">
                {candidates.length === 0
                  ? "کاربری برای افزودن وجود ندارد."
                  : "کاربری با این جستجو پیدا نشد."}
              </p>
            ) : (
              visible.map((u) => {
                const on = userId === String(u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      setUserId(String(u.id));
                      setError(null);
                    }}
                    className={`flex min-h-12 w-full touch-manipulation items-center gap-3 rounded-lg px-3 text-right transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
                      on
                        ? "bg-blue/10 text-blue"
                        : "text-foreground hover:bg-black/5 dark:hover:bg-white/10"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">
                        {u.profile?.display_name || u.username}
                      </span>
                      <span
                        dir="ltr"
                        className="block truncate text-right text-xs tabular-nums text-muted"
                      >
                        {u.phone}
                      </span>
                    </span>
                    {on && <LuCheck aria-hidden className="size-4 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div>
          <span className="mb-2 block text-xs font-semibold text-muted">
            نقش ادمین (اختیاری)
          </span>
          <RolePicker
            roles={roles}
            value={roleId}
            optional
            onChange={(id) => {
              setRoleId(id);
              setError(null);
            }}
          />
          <p className="mt-2 text-[11px] leading-5 text-muted">
            اگر نقشی انتخاب نکنید، ادمین بدون نقش ساخته می‌شود.
          </p>
        </div>

        <FormError text={error} />

        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-12 w-full touch-manipulation items-center justify-center rounded-xl bg-blue text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "در حال افزودن..." : "افزودن ادمین"}
        </button>
      </form>
    </Modal>
  );
}
