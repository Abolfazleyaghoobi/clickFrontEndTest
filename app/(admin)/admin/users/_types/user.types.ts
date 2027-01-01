export type UserStatus = "active" | "inactive" | "banned";

export interface UserProfile {
  id?: string;
  display_name: string | null;
  bio?: string | null;
  avatar_url: string | null;
  banner_url?: string | null;
}

export interface StudyDeskUser {
  id: string;
  step_status: string;
  steps?: { id: number | string; step_title: string } | null;
}

export interface User {
  id: string;
  username: string;
  phone: string;
  role: string;
  status: string;
  level: number;
  step_balance_green: number;
  step_balance_purple: number;
  profile: UserProfile | null;
  study_desk_users?: StudyDeskUser[];
  last_active_at: string | null;
  created_at: string;
  updated_at?: string;
}

export interface BanRecord {
  id: string;
  userId: string;
  message: string;
  adminId: string;
  created_at: string;
}

export interface BanDetails {
  /** شمارهٔ ادمینی که بن کرده؛ برای بن سیستمی null */
  adminPhone: string | null;
  ban: BanRecord;
}

export type UserFilter = "all" | "active" | "banned";
