import { FaUsers, FaUserSlash } from "react-icons/fa";

import type { User } from "../_types/user.types";

type Props = {
  users: User[];
};

const toFa = (value: number) =>
  String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

const TONES = {
  blue: {
    icon: "bg-blue/15 text-sky",
    glow: "bg-blue/20",
    hover: "hover:border-blue/40",
  },
  red: {
    icon: "bg-red-400/15 text-red-400",
    glow: "bg-red-400/15",
    hover: "hover:border-red-400/30",
  },
} as const;

export default function UsersStats({ users }: Props) {
  const banned = users.filter((user) => user.status === "banned").length;

  const stats = [
    { label: "کل کاربران", value: users.length, icon: FaUsers, tone: "blue" },
    {
      label: "مسدود شده",
      value: banned,
      icon: FaUserSlash,
      tone: "red",
    },
  ] as const;

  return (
    <section className="mb-6 grid grid-cols-2 gap-3">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const tone = TONES[stat.tone];

        return (
          <div
            key={stat.label}
            className={`
              group relative overflow-hidden rounded-2xl border border-border
              bg-white/[0.03] p-4 backdrop-blur-xl
              transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/[0.05]
              ${tone.hover}
            `}
          >
            {/* Glow */}
            <div
              className={`
                pointer-events-none absolute -left-8 -top-8 h-24 w-24 rounded-full
                opacity-60 blur-2xl transition-opacity duration-500 group-hover:opacity-100
                ${tone.glow}
              `}
            />

            <div className="relative flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-xs text-muted">{stat.label}</p>

                <p className="mt-1.5 text-2xl font-bold tabular-nums text-foreground">
                  {toFa(stat.value)}
                </p>
              </div>

              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tone.icon}`}
              >
                <Icon size={17} />
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
