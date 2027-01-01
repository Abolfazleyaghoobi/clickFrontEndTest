import type { LeaderboardPeriod } from "../_types/leaderboard";

export const PERIOD_LABELS: Record<LeaderboardPeriod, string> = {
  weekly: "هفتگی",
  monthly: "ماهانه",
  yearly: "سالانه",
  level: "برترین لول‌ها",
};

export function getMetricUnit(period: LeaderboardPeriod) {
  return period === "level" ? "لول" : "امتیاز";
}
