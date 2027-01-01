"use client";

import { useCallback, useEffect, useState } from "react";
import AccessDenied from "../../_components/AccessDenied";
import { useDashboard } from "../_hooks/useDashboard";
import {
  OverviewCard,
  RegistrationsCard,
  RevenueCard,
  StepsCard,
} from "./AnalyticsCards";
import DashboardHeader from "./DashboardHeader";
import KpiCards from "./KpiCards";
import {
  LatestBans,
  LatestNotifications,
  LatestRegistrations,
  LatestTransactions,
} from "./LatestLists";
import TaskCards from "./TaskCards";

/** اگر جواب‌ها خیلی دیر آمدند، داشبورد با داده‌های رسیده نمایش داده می‌شود */
const MAX_WAIT_MS = 6000;

function CheckingAccess() {
  return (
    <div
      role="status"
      aria-label="در حال بررسی دسترسی"
      className="flex min-h-[60dvh] items-center justify-center"
    >
      <span className="size-8 animate-spin rounded-full border-[3px] border-foreground/15 border-t-sky-400" />
    </div>
  );
}

export default function DashboardView() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [timedOut, setTimedOut] = useState(false);
  const d = useDashboard(refreshKey);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  // سقف انتظار برای بررسی اولیهٔ دسترسی
  useEffect(() => {
    const id = setTimeout(() => setTimedOut(true), MAX_WAIT_MS);
    return () => clearTimeout(id);
  }, []);

  // تا مشخص نشود ادمین به چه بخش‌هایی دسترسی دارد، هیچ چیز از صفحه نمایش داده نمی‌شود
  const ready = d.allSettled || timedOut;
  if (!ready) return <CheckingAccess />;

  // هیچ‌کدام از آمارها در دسترس نیست
  if (d.allForbidden) return <AccessDenied />;

  return (
    <div className="space-y-5 pb-10">
      <DashboardHeader onRefresh={refresh} refreshing={d.refreshing} />

      <TaskCards
        pendingTransactions={d.pendingTransactions}
        unscoredProjects={d.unscoredProjects}
        unscoredConferences={d.unscoredConferences}
        unansweredSupport={d.unansweredSupport}
      />

      <KpiCards
        revenue={d.revenue}
        usersStats={d.usersStats}
        registrations={d.registrations}
        soldSteps={d.soldSteps}
        bannedUsers={d.bannedUsers}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <RevenueCard widget={d.revenue} className="lg:col-span-2" />
        <StepsCard widget={d.soldSteps} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <RegistrationsCard widget={d.registrations} className="lg:col-span-2" />
        <OverviewCard
          paths={d.pathsCount}
          courses={d.coursesStats}
          team={d.adminsRoles}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <LatestTransactions widget={d.latestTransactions} className="lg:col-span-2" />
        <LatestRegistrations widget={d.latestRegistrations} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <LatestBans widget={d.latestBans} className="lg:col-span-2" />
        <LatestNotifications widget={d.latestNotifications} />
      </div>
    </div>
  );
}
