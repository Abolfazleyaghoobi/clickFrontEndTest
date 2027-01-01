"use client";

import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { LuBan, LuBanknote, LuDiamond, LuUserPlus, LuUsers } from "react-icons/lu";
import type { Widget } from "../_hooks/useWidget";
import type {
  DailyRegistrations,
  DailyRevenue,
  SoldSteps,
  UsersStats,
} from "../_types/dashboard.types";
import {
  compactToman,
  formatNumber,
  revenueSummary,
  toNumber,
} from "../_utils/dashboard";
import { Sparkline } from "./Charts";
import { StatSlot, TrendChip } from "./Widget";

interface Props {
  revenue: Widget<DailyRevenue[]>;
  usersStats: Widget<UsersStats>;
  registrations: Widget<DailyRegistrations[]>;
  soldSteps: Widget<SoldSteps>;
  bannedUsers: Widget<unknown[]>;
}

function KpiCard({
  title,
  value,
  unit,
  hint,
  icon: Icon,
  iconClass,
  spark,
}: {
  title: string;
  value: string;
  unit?: string;
  hint?: ReactNode;
  icon: IconType;
  iconClass: string;
  spark?: { values: number[]; color: string };
}) {
  return (
    <article className="min-w-0 rounded-2xl border border-border bg-black/[0.02] p-3.5 dark:bg-white/[0.03] sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs text-muted">{title}</p>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-xl font-black tabular-nums text-foreground sm:text-2xl">
              {value}
            </span>
            {unit && <span className="text-[11px] text-muted">{unit}</span>}
          </p>
        </div>

        <span
          aria-hidden
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon className="size-5" />
        </span>
      </div>

      {hint && (
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] leading-5 text-muted">
          {hint}
        </div>
      )}

      {spark && (
        <div className="mt-2 h-8">
          <Sparkline values={spark.values} color={spark.color} />
        </div>
      )}
    </article>
  );
}

export default function KpiCards({
  revenue,
  usersStats,
  registrations,
  soldSteps,
  bannedUsers,
}: Props) {
  const regValues =
    registrations.state.status === "ready"
      ? registrations.state.data.map((r) => toNumber(r.count))
      : null;

  const totalUsers =
    usersStats.state.status === "ready"
      ? toNumber(usersStats.state.data.totalUsers)
      : 0;

  return (
    <section
      aria-label="شاخص‌های کلی"
      className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4"
    >
      <StatSlot widget={revenue}>
        {(rows) => {
          const s = revenueSummary(rows);
          const money = compactToman(s.total);
          return (
            <KpiCard
              title="درآمد ۳۰ روز اخیر"
              value={money.value}
              unit={money.unit}
              icon={LuBanknote}
              iconClass="bg-blue/10 text-blue"
              hint={<TrendChip pct={s.pct} fromZero={s.hasGrowthFromZero} />}
              spark={{ values: s.values, color: "#3b82f6" }}
            />
          );
        }}
      </StatSlot>

      <StatSlot widget={usersStats}>
        {(data) => (
          <KpiCard
            title="کل کاربران"
            value={formatNumber(toNumber(data.totalUsers))}
            icon={LuUsers}
            iconClass="bg-violet-500/10 text-violet-600 dark:text-violet-400"
            hint={
              <span className="inline-flex items-center gap-1">
                <LuUserPlus aria-hidden className="size-3" />
                {formatNumber(toNumber(data.newUsersThisWeek))} نفر این هفته
              </span>
            }
            spark={regValues ? { values: regValues, color: "#8b5cf6" } : undefined}
          />
        )}
      </StatSlot>

      <StatSlot widget={soldSteps}>
        {(data) => (
          <KpiCard
            title="استپ فروخته‌شده این ماه"
            value={formatNumber(toNumber(data.totalSoldThisMonth))}
            unit="استپ"
            icon={LuDiamond}
            iconClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            hint={
              <>
                <span className="inline-flex items-center gap-1">
                  <LuDiamond aria-hidden className="size-3 fill-emerald-500 text-emerald-500" />
                  سبز {formatNumber(toNumber(data.greenSoldThisMonth))}
                </span>
                <span className="inline-flex items-center gap-1">
                  <LuDiamond aria-hidden className="size-3 fill-violet-500 text-violet-500" />
                  بنفش {formatNumber(toNumber(data.purpleSoldThisMonth))}
                </span>
              </>
            }
          />
        )}
      </StatSlot>

      <StatSlot widget={bannedUsers}>
        {(list) => (
          <KpiCard
            title="کاربران مسدود"
            value={formatNumber(list.length)}
            icon={LuBan}
            iconClass="bg-rose-500/10 text-rose-600 dark:text-rose-400"
            hint={
              totalUsers > 0
                ? `${formatNumber(Math.round((list.length / totalUsers) * 100))}٪ از کل کاربران`
                : undefined
            }
          />
        )}
      </StatSlot>
    </section>
  );
}
