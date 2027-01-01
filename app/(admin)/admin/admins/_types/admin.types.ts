export interface RoleInfo {
  id: string;
  name: string;
  color: string | null;
}

export interface MentorUser {
  id: string;
  username: string;
  phone: string;
  status?: string;
  last_active_at?: string | null;
  created_at?: string;
}

/** ادمین = منتور در بک‌اند */
export interface Mentor {
  id: string;
  username?: string;
  phone?: string;
  /** ممکن است لیست رمز را برنگرداند */
  password?: string | null;
  role: RoleInfo | null;
  user?: MentorUser | null;
  created_at?: string;
}

export interface CandidateUser {
  id: string;
  username: string;
  phone: string;
  status: string;
  profile?: { display_name: string | null } | null;
}

export interface AddMentorResult {
  mentor: Mentor;
  password: string | null;
}
