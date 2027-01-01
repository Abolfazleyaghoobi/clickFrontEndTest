import { FiShield, FiUserX, FiUsers } from "react-icons/fi";
import type { Mentor } from "../_types/admin.types";
import { formatNumber } from "../_utils/admins";

export default function AdminStats({ mentors }: { mentors: Mentor[] }) {
  const rolesInUse = new Set(
    mentors.filter((m) => m.role).map((m) => m.role!.id),
  ).size;
  const withoutRole = mentors.filter((m) => !m.role).length;

  const stats = [
    {
      title: "کل ادمین‌ها",
      value: mentors.length,
      icon: FiUsers,
      color: "text-sky-600 dark:text-sky-400",
      iconBg: "bg-sky-500/10",
      accent: "bg-sky-400",
    },
    {
      title: "نقش‌های در حال استفاده",
      value: rolesInUse,
      icon: FiShield,
      color: "text-violet-600 dark:text-violet-400",
      iconBg: "bg-violet-500/10",
      accent: "bg-violet-400",
    },
    {
      title: "ادمین بدون نقش",
      value: withoutRole,
      icon: FiUserX,
      color: "text-amber-600 dark:text-amber-400",
      iconBg: "bg-amber-500/10",
      accent: "bg-amber-400",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <article
            key={item.title}
            className="group relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border border-border bg-black/[0.02] p-4 transition-all duration-300 hover:-translate-y-0.5 dark:bg-white/[0.03]"
          >
            {/* نوار رنگی سمت راست */}
            <div
              className={`absolute right-0 top-5 h-10 w-[3px] rounded-l-full ${item.accent} opacity-60 transition-all duration-300 group-hover:h-14 group-hover:opacity-100`}
            />

            <div className="min-w-0 pr-1">
              <p className="truncate text-xs text-muted sm:text-sm">
                {item.title}
              </p>
              <p className="mt-1.5 text-2xl font-black leading-none tabular-nums text-foreground sm:text-3xl">
                {formatNumber(item.value)}
              </p>
            </div>

            <div
              className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${item.iconBg} ${item.color}`}
            >
              <Icon size={22} strokeWidth={1.8} />
            </div>
          </article>
        );
      })}
    </section>
  );
}
