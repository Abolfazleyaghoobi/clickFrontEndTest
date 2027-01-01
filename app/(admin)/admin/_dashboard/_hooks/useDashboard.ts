"use client";

import {
  fetchAdminsRolesStats,
  fetchBannedUsers,
  fetchCoursesStats,
  fetchLatestBans,
  fetchLatestNotifications,
  fetchLatestRegistrations,
  fetchLatestTransactions,
  fetchPathsCount,
  fetchPendingTransactions,
  fetchRegistrations30,
  fetchRevenue30,
  fetchSoldSteps,
  fetchUnansweredSupport,
  fetchUnscoredConferences,
  fetchUnscoredProjects,
  fetchUsersStats,
} from "../_services/dashboard.service";
import { useWidget } from "./useWidget";

/** همهٔ ویجت‌ها هم‌زمان و مستقل از هم لود می‌شوند */
export function useDashboard(refreshKey: number) {
  const pendingTransactions = useWidget(fetchPendingTransactions, refreshKey);
  const unscoredProjects = useWidget(fetchUnscoredProjects, refreshKey);
  const unscoredConferences = useWidget(fetchUnscoredConferences, refreshKey);
  const unansweredSupport = useWidget(fetchUnansweredSupport, refreshKey);

  const usersStats = useWidget(fetchUsersStats, refreshKey);
  const soldSteps = useWidget(fetchSoldSteps, refreshKey);
  const bannedUsers = useWidget(fetchBannedUsers, refreshKey);

  const revenue = useWidget(fetchRevenue30, refreshKey);
  const registrations = useWidget(fetchRegistrations30, refreshKey);

  const latestTransactions = useWidget(fetchLatestTransactions, refreshKey);
  const latestRegistrations = useWidget(fetchLatestRegistrations, refreshKey);
  const latestBans = useWidget(fetchLatestBans, refreshKey);
  const latestNotifications = useWidget(fetchLatestNotifications, refreshKey);

  const pathsCount = useWidget(fetchPathsCount, refreshKey);
  const coursesStats = useWidget(fetchCoursesStats, refreshKey);
  const adminsRoles = useWidget(fetchAdminsRolesStats, refreshKey);

  const all = [
    pendingTransactions,
    unscoredProjects,
    unscoredConferences,
    unansweredSupport,
    usersStats,
    soldSteps,
    bannedUsers,
    revenue,
    registrations,
    latestTransactions,
    latestRegistrations,
    latestBans,
    latestNotifications,
    pathsCount,
    coursesStats,
    adminsRoles,
  ];

  return {
    pendingTransactions,
    unscoredProjects,
    unscoredConferences,
    unansweredSupport,
    usersStats,
    soldSteps,
    bannedUsers,
    revenue,
    registrations,
    latestTransactions,
    latestRegistrations,
    latestBans,
    latestNotifications,
    pathsCount,
    coursesStats,
    adminsRoles,
    refreshing: all.some((w) => w.refreshing),
    allSettled: all.every((w) => w.state.status !== "loading"),
    allForbidden: all.every((w) => w.state.status === "forbidden"),
  };
}
