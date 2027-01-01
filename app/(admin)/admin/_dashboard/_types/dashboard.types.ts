export interface CountResult {
  count: number;
}

export interface UsersStats {
  totalUsers: number;
  newUsersThisWeek: number;
}

export interface SoldSteps {
  greenSoldThisMonth: number;
  purpleSoldThisMonth: number;
  totalSoldThisMonth: number;
}

export interface DailyRevenue {
  date: string;
  revenue: number;
}

export interface DailyRegistrations {
  date: string;
  count: number;
}

export interface LatestTransaction {
  id: string;
  amount: string | number;
  stepType: string;
  stepBlancsCount: number;
  status: string;
  createdAt: string;
  user: { id: string; username: string; phone: string } | null;
}

export interface LatestRegistration {
  id: string;
  username: string;
  phone: string;
  registeredAt: string;
}

export interface LatestBan {
  banId: string;
  reason: string;
  bannedAt: string;
  bannedBy: string;
  user: { id: string; username: string; phone: string } | null;
}

export interface CoursesStats {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
}

export interface AdminsRolesStats {
  totalAdmins: number;
  adminsCount: number;
  mentorsCount: number;
  totalRoles: number;
}

export interface LatestNotification {
  id: string | number;
  sender_name: string | null;
  title: string;
  content: { type: string; value: string }[];
  created_at: string;
}
