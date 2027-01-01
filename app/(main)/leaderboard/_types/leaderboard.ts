export type LeaderboardPeriod = "weekly" | "monthly" | "yearly" | "level";

export interface LeaderboardUser {
  id: string;
  name: string;
  username: string;
  avatarUrl: string | null;
  githubUrl?: string | null;
  portfolioUrl?: string | null;
  value: number;
  level?: number;
}
