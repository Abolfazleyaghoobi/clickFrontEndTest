import UserCard from "./UserCard";
import type { BanRecord, User } from "../_types/user.types";

type Props = {
  users: User[];
  bans: Record<string, BanRecord>;
  onBan: (user: User) => void;
  onUnban: (user: User) => void;
  onInfo: (user: User) => void;
};

export default function UsersList({
  users,
  bans,
  onBan,
  onUnban,
  onInfo,
}: Props) {
  if (!users.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.015] px-4 py-16 text-center">
        <h3 className="text-sm font-semibold text-white/70">کاربری پیدا نشد</h3>
        <p className="mt-2 text-xs text-white/30">
          عبارت جستجو یا فیلتر را تغییر دهید.
        </p>
      </div>
    );
  }

  return (
    <section className="grid gap-4 sm:gap-5 md:grid-cols-2">
      {users.map((user) => (
        <UserCard
          key={user.id}
          user={user}
          ban={bans[String(user.id)]}
          onBan={onBan}
          onUnban={onUnban}
          onInfo={onInfo}
        />
      ))}
    </section>
  );
}
