import type { LeaderboardPeriod, LeaderboardUser } from "../_types/leaderboard";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

const USERS_PAGE_SIZE = 20;
const SCORE_FIRST_PAGE_SIZE = 20;
const SCORE_NEXT_PAGE_SIZE = 9;

interface ApiUser {
  userId: string | number;
  username: string;
  displayName: string | null;
  avatar: string | null;
  githubUrl: string | null;
  portfolioUrl: string | null;
  score?: number;
  level?: number;
}

interface ApiResponse {
  success: boolean;
  data: ApiUser[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface LeaderboardPage {
  users: LeaderboardUser[];
  hasMore: boolean;
}

type RankedUser = LeaderboardUser & {
  level: number;
};

function resolveAvatar(avatar: string | null): string | null {
  if (!avatar) return null;
  if (avatar.startsWith("winkfold:")) return avatar;

  if (/^https?:\/\//i.test(avatar)) {
    return avatar;
  }

  return `${API_URL}/${avatar.replace(/^\//, "")}`;
}

function resolveProfileUrl(url: string | null): string | null {
  if (!url) return null;

  const normalizedUrl = url.trim();

  if (!normalizedUrl) return null;

  return /^https?:\/\//i.test(normalizedUrl)
    ? normalizedUrl
    : `https://${normalizedUrl}`;
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    signal,
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}

function validateResponse(body: ApiResponse): void {
  if (!body.success || !Array.isArray(body.data)) {
    throw new Error("Invalid leaderboard response");
  }
}

/**
 * Fetches every active user.
 * The global endpoint returns users ordered by level.
 */
async function fetchAllUsers(signal?: AbortSignal): Promise<ApiUser[]> {
  const users: ApiUser[] = [];
  const seenIds = new Set<string>();

  for (let page = 1; ; page++) {
    const body = await request<ApiResponse>(
      `/global/top_user?page=${page}&limit=${USERS_PAGE_SIZE}`,
      signal,
    );

    validateResponse(body);

    let newUsersCount = 0;

    for (const user of body.data) {
      const id = String(user.userId);

      if (!seenIds.has(id)) {
        seenIds.add(id);
        users.push(user);
        newUsersCount++;
      }
    }

    // Stop when the API returns an empty or incomplete page.
    if (body.data.length < USERS_PAGE_SIZE) {
      break;
    }

    // Prevent infinite loops if the API repeats the same page.
    if (newUsersCount === 0) {
      break;
    }

    // Do not trust pagination.totalPages because the API
    // may report an incorrect value.
  }

  return users;
}

/**
 * Fetches all non-zero scores for the selected period.
 */
async function fetchAllScores(
  period: Exclude<LeaderboardPeriod, "level">,
  signal?: AbortSignal,
): Promise<ApiUser[]> {
  const scoredUsers: ApiUser[] = [];

  for (let page = 1; ; page++) {
    const expectedPageSize =
      page === 1 ? SCORE_FIRST_PAGE_SIZE : SCORE_NEXT_PAGE_SIZE;

    const body = await request<ApiResponse>(
      `/leaderboard?type=${period}&page=${page}`,
      signal,
    );

    validateResponse(body);

    scoredUsers.push(...body.data);

    if (body.data.length < expectedPageSize) {
      break;
    }
  }

  return scoredUsers;
}

function mapUser(user: ApiUser, value: number): RankedUser {
  return {
    id: String(user.userId),
    name: user.displayName || user.username,
    username: user.username,
    avatarUrl: resolveAvatar(user.avatar),
    githubUrl: resolveProfileUrl(user.githubUrl),
    portfolioUrl: resolveProfileUrl(user.portfolioUrl),
    value,
    level: Number(user.level ?? 0),
  };
}

function sortUsers(
  users: RankedUser[],
  period: LeaderboardPeriod,
): RankedUser[] {
  return [...users].sort((a, b) => {
    // Top levels must be ranked by actual level.
    if (period === "level") {
      return b.level - a.level || a.username.localeCompare(b.username);
    }

    // Other periods must be ranked by their own score.
    return (
      b.value - a.value ||
      b.level - a.level ||
      a.username.localeCompare(b.username)
    );
  });
}

export interface MyLeaderboardRank {
  user: LeaderboardUser;
  rank: number;
  users: LeaderboardUser[];
}

export async function fetchMyLeaderboardRank(
  period: LeaderboardPeriod,
  userId: string,
  signal?: AbortSignal,
): Promise<MyLeaderboardRank | null> {
  const allUsers = await fetchAllUsers(signal);

  if (allUsers.length === 0) return null;

  let rankedUsers: RankedUser[];

  if (period === "level") {
    rankedUsers = allUsers.map((user) =>
      mapUser(user, Number(user.level ?? 0)),
    );
  } else {
    const scoredUsers = await fetchAllScores(period, signal);
    const scoreByUserId = new Map<string, number>();

    for (const user of scoredUsers) {
      scoreByUserId.set(String(user.userId), Number(user.score ?? 0));
    }

    rankedUsers = allUsers.map((user) =>
      mapUser(user, scoreByUserId.get(String(user.userId)) ?? 0),
    );
  }

  const sortedUsers = sortUsers(rankedUsers, period);
  const index = sortedUsers.findIndex((user) => user.id === userId);

  if (index === -1) return null;

  return {
    user: sortedUsers[index],
    rank: index + 1,
    users: sortedUsers,
  };
}

export async function fetchLeaderboard(
  period: LeaderboardPeriod,
  page: number,
  signal?: AbortSignal,
): Promise<LeaderboardPage> {
  const isLevel = period === "level";

  // Fetch all active users, including users with zero scores.
  const allUsers = await fetchAllUsers(signal);

  if (allUsers.length === 0) {
    return {
      users: [],
      hasMore: false,
    };
  }

  let rankedUsers: RankedUser[];

  if (isLevel) {
    // Level leaderboard uses only the actual user levels.
    rankedUsers = allUsers.map((user) =>
      mapUser(user, Number(user.level ?? 0)),
    );
  } else {
    // Fetch scores for the selected period.
    const scoredUsers = await fetchAllScores(period, signal);

    const scoreByUserId = new Map<string, number>();

    for (const user of scoredUsers) {
      scoreByUserId.set(String(user.userId), Number(user.score ?? 0));
    }

    // Merge scores with all active users.
    // Users without a score receive zero.
    rankedUsers = allUsers.map((user) =>
      mapUser(user, scoreByUserId.get(String(user.userId)) ?? 0),
    );
  }

  const sortedUsers = sortUsers(rankedUsers, period);

  // Level pages always contain 20 users.
  // Score pages contain 20 users initially, then 9.
  const pageSize = isLevel
    ? USERS_PAGE_SIZE
    : page === 1
      ? SCORE_FIRST_PAGE_SIZE
      : SCORE_NEXT_PAGE_SIZE;

  const start = isLevel
    ? (page - 1) * USERS_PAGE_SIZE
    : page === 1
      ? 0
      : SCORE_FIRST_PAGE_SIZE + (page - 2) * SCORE_NEXT_PAGE_SIZE;

  const users = sortedUsers.slice(start, start + pageSize);

  return {
    users,
    hasMore: start + pageSize < sortedUsers.length,
  };
}
