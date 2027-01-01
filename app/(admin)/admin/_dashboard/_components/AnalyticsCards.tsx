"use client";

import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { LuBookOpen, LuDiamond, LuKeyRound, LuLayers, LuShield } from "react-icons/lu";
import type { Widget } from "../_hooks/useWidget";
import type {
  AdminsRolesStats,
  CountResult,
  CoursesStats,
  DailyRegistrations,
  DailyRevenue,
  SoldSteps,
} from "../_types/dashboard.types";
import {
  axisToman,
  formatNumber,
  formatToman,
  revenueSummary,
  sum,
  toNumber,
} from "../_utils/dashboard";
import { AreaChart, BarChart, DonutChart } from "./Charts";
import { Card, StatSlot, TrendChip, WidgetFrame } from "./Widget";

/* ------------------------------ درآمد ------------------------------ */

export function RevenueCard({
  widget,
  className,
}: {
  widget: Widget<DailyRevenue[]>;
  className?: string;
}) {
  return (
    <WidgetFrame
      widget={widget}
      title="درآمد ۳۰ روز اخیر"
      subtitle="مجموع تراکنش‌های تأییدشده در هر روز"
      href="/admin/payments"
      linkLabel="تراکنش‌ها"
      skeleton="h-64"
      className={className}
    >
      {(rows) => {
        const s = revenueSummary(rows);
        return (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-xl font-black tabular-nums text-foreground sm:text-2xl">
                {formatToman(s.total)}
              </p>
              <TrendChip pct={s.pct} fromZero={s.hasGrowthFromZero} />
              {s.pct !== null && (
                <span className="text-[11px] text-muted">
                  ۱۵ روز اخیر نسبت به ۱۵ روز قبل
                </span>
              )}
            </div>

            <AreaChart
              label="نمودار درآمد روزانه در ۳۰ روز گذشته"
              data={rows.map((r) => ({ date: r.date, value: toNumber(r.revenue) }))}
              color="#3b82f6"
              formatValue={formatToman}
              formatAxis={axisToman}
            />

            {s.total === 0 && (
              <p className="mt-3 text-center text-xs text-muted">
                در این بازه درآمدی ثبت نشده است.
              </p>
            )}
          </>
        );
      }}
    </WidgetFrame>
  );
}

/* ------------------------------ ثبت‌نام ------------------------------ */

export function RegistrationsCard({
  widget,
  className,
}: {
  widget: Widget<DailyRegistrations[]>;
  className?: string;
}) {
  return (
    <WidgetFrame
      widget={widget}
      title="ثبت‌نام کاربران جدید"
      subtitle="تعداد ثبت‌نام در هر روز طی ۳۰ روز گذشته"
      href="/admin/users"
      linkLabel="کاربران"
      skeleton="h-56"
      className={className}
    >
      {(rows) => {
        const total = sum(rows.map((r) => toNumber(r.count)));
        return (
          <>
            <p className="mb-4 text-xl font-black tabular-nums text-foreground sm:text-2xl">
              {formatNumber(total)}
              <span className="mr-1.5 text-xs font-medium text-muted">
                ثبت‌نام در ۳۰ روز
              </span>
            </p>

            <BarChart
              label="نمودار ثبت‌نام روزانه کاربران"
              data={rows.map((r) => ({ date: r.date, value: toNumber(r.count) }))}
              color="#8b5cf6"
              formatValue={(n) => `${formatNumber(n)} ثبت‌نام`}
            />
          </>
        );
      }}
    </WidgetFrame>
  );
}

/* ------------------------------ سبز و بنفش ------------------------------ */

export function StepsCard({
  widget,
  className,
}: {
  widget: Widget<SoldSteps>;
  className?: string;
}) {
  return (
    <WidgetFrame
      widget={widget}
      title="فروش استپ این ماه"
      subtitle="سهم استپ سبز و بنفش"
      href="/admin/payments"
      linkLabel="تراکنش‌ها"
      skeleton="h-72"
      className={className}
    >
      {(data) => {
        const green = toNumber(data.greenSoldThisMonth);
        const purple = toNumber(data.purpleSoldThisMonth);
        const total = toNumber(data.totalSoldThisMonth) || green + purple;

        return (
          <>
            <DonutChart
              centerValue={formatNumber(total)}
              centerLabel="استپ فروخته‌شده"
              segments={[
                { label: "سبز", value: green, color: "#10b981" },
                { label: "بنفش", value: purple, color: "#8b5cf6" },
              ]}
            />

            <ul className="mt-5 grid grid-cols-2 gap-2.5">
              {[
                { label: "استپ سبز", value: green, fill: "fill-emerald-500 text-emerald-500" },
                { label: "استپ بنفش", value: purple, fill: "fill-violet-500 text-violet-500" },
              ].map((item) => (
                <li
                  key={item.label}
                  className="rounded-xl border border-border bg-black/[0.03] p-3 dark:bg-white/[0.04]"
                >
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    <LuDiamond aria-hidden className={`size-3.5 ${item.fill}`} />
                    {item.label}
                  </p>
                  <p className="mt-1 text-lg font-black tabular-nums text-foreground">
                    {formatNumber(item.value)}
                  </p>
                </li>
              ))}
            </ul>

            {total === 0 && (
              <p className="mt-3 text-center text-xs text-muted">
                این ماه فروشی ثبت نشده است.
              </p>
            )}
          </>
        );
      }}
    </WidgetFrame>
  );
}

/* ------------------------------ محتوا و تیم ------------------------------ */

function Tile({
  icon: Icon,
  iconClass,
  label,
  value,
  hint,
}: {
  icon: IconType;
  iconClass: string;
  label: string;
  value: number;
  hint?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-black/[0.03] p-3 dark:bg-white/[0.04]">
      <span
        aria-hidden
        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
      >
        <Icon className="size-5" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted">{label}</p>
        <p className="mt-0.5 text-lg font-black tabular-nums leading-none text-foreground">
          {formatNumber(value)}
        </p>
        {hint && <p className="mt-1 text-[11px] leading-5 text-muted">{hint}</p>}
      </div>
    </div>
  );
}

export function OverviewCard({
  paths,
  courses,
  team,
  className,
}: {
  paths: Widget<CountResult>;
  courses: Widget<CoursesStats>;
  team: Widget<AdminsRolesStats>;
  className?: string;
}) {
  const allForbidden = [paths, courses, team].every(
    (w) => w.state.status === "forbidden",
  );
  if (allForbidden) return null;

  return (
    <Card className={className}>
      <div className="p-4 pb-3 sm:p-5 sm:pb-3">
        <h2 className="text-sm font-black text-foreground sm:text-base">
          محتوا و تیم
        </h2>
        <p className="mt-0.5 text-[11px] leading-5 text-muted sm:text-xs">
          نگاه سریع به مسیرها، دوره‌ها و مدیران
        </p>
      </div>

      <div className="grid gap-2.5 px-4 pb-4 sm:px-5 sm:pb-5">
        <StatSlot widget={paths} skeleton="h-[68px]">
          {(d) => (
            <Tile
              icon={LuLayers}
              iconClass="bg-sky-500/10 text-sky-600 dark:text-sky-400"
              label="مسیرها"
              value={toNumber(d.count)}
            />
          )}
        </StatSlot>

        <StatSlot widget={courses} skeleton="h-[68px]">
          {(d) => (
            <Tile
              icon={LuBookOpen}
              iconClass="bg-blue/10 text-blue"
              label="دوره‌ها"
              value={toNumber(d.totalCourses)}
              hint={`منتشرشده ${formatNumber(toNumber(d.publishedCourses))} · پیش‌نویس ${formatNumber(toNumber(d.draftCourses))}`}
            />
          )}
        </StatSlot>

        <StatSlot widget={team} skeleton="h-[68px]">
          {(d) => (
            <>
              <Tile
                icon={LuShield}
                iconClass="bg-amber-500/10 text-amber-600 dark:text-amber-400"
                label="ادمین‌ها و منتورها"
                value={toNumber(d.totalAdmins)}
                hint={`ادمین ${formatNumber(toNumber(d.adminsCount))} · منتور ${formatNumber(toNumber(d.mentorsCount))}`}
              />
              <Tile
                icon={LuKeyRound}
                iconClass="bg-violet-500/10 text-violet-600 dark:text-violet-400"
                label="نقش‌ها"
                value={toNumber(d.totalRoles)}
              />
            </>
          )}
        </StatSlot>
      </div>
    </Card>
  );
}
