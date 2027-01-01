"use client";

import { useCallback, useMemo, useState } from "react";

import { useUsers } from "../_hooks/useUsers";
import type { User, UserFilter } from "../_types/user.types";
import { getStatus, matchesSearch } from "../_utils/users";
import BanInfoModal from "./BanInfoModal";
import BanUserModal from "./BanUserModal";
import Toast from "./Toast";
import UnbanUserModal from "./UnbanUserModal";
import UsersHeader from "./UsersHeader";
import UsersList from "./UsersList";
import UsersStats from "./UsersStats";
import UsersToolbar from "./UsersToolbar";

export default function UsersPageClient() {
  const { users, bans, isLoading, error, reload, markBanned, markUnbanned } =
    useUsers();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<UserFilter>("all");
  const [banTarget, setBanTarget] = useState<User | null>(null);
  const [unbanTarget, setUnbanTarget] = useState<User | null>(null);
  const [infoTarget, setInfoTarget] = useState<User | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const closeBan = useCallback(() => setBanTarget(null), []);
  const closeUnban = useCallback(() => setUnbanTarget(null), []);
  const closeInfo = useCallback(() => setInfoTarget(null), []);
  const closeToast = useCallback(() => setToast(null), []);

  const counts = useMemo(() => {
    const totals: Record<UserFilter, number> = {
      all: users.length,
      active: 0,
      banned: 0,
    };
    for (const u of users) {
      const s = getStatus(u.status);
      if (s === "banned") totals.banned += 1;
      else totals.active += 1;
    }
    return totals;
  }, [users]);

  const filteredUsers = useMemo(
    () =>
      users.filter((user) => {
        const status = getStatus(user.status);
        const matchesFilter =
          filter === "all" ||
          (filter === "banned" ? status === "banned" : status !== "banned");

        return matchesFilter && matchesSearch(user, search);
      }),
    [users, search, filter],
  );

  return (
    <main className="min-h-[100dvh] bg-background text-white">
      <div className="mx-auto w-full max-w-7xl px-2 py-5 pb-10 sm:px-7 sm:py-8 lg:px-10">
        <UsersHeader onRefresh={reload} loading={isLoading} />

        {!isLoading && !error && <UsersStats users={users} />}

        <UsersToolbar
          search={search}
          filter={filter}
          counts={counts}
          onSearchChange={setSearch}
          onFilterChange={setFilter}
        />

        {isLoading ? (
          <div
            role="status"
            aria-label="در حال دریافت کاربران"
            className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-[22px] border border-white/[0.06] bg-white/[0.03]"
              />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-400/25 bg-red-500/[0.05] p-6 text-center"
          >
            <p className="text-sm leading-7 text-red-300">{error}</p>
            <button
              type="button"
              onClick={reload}
              className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-bold text-sky-300 transition hover:bg-white/[0.05]"
            >
              تلاش دوباره
            </button>
          </div>
        ) : (
          <UsersList
            users={filteredUsers}
            bans={bans}
            onBan={setBanTarget}
            onUnban={setUnbanTarget}
            onInfo={setInfoTarget}
          />
        )}
      </div>

      {banTarget && (
        <BanUserModal
          user={banTarget}
          onClose={closeBan}
          onDone={(id, message) => {
            markBanned(id, message);
            setToast("کاربر مسدود شد.");
          }}
        />
      )}

      {unbanTarget && (
        <UnbanUserModal
          user={unbanTarget}
          onClose={closeUnban}
          onDone={(id) => {
            markUnbanned(id);
            setToast("مسدودیت کاربر برداشته شد.");
          }}
        />
      )}

      {infoTarget && <BanInfoModal user={infoTarget} onClose={closeInfo} />}
      {toast && <Toast text={toast} onClose={closeToast} />}
    </main>
  );
}
