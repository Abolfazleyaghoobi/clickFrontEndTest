import Link from "next/link";
import { Globe } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import type { LeaderboardUser } from "../_types/leaderboard";
import Avatar from "./Avatar";

interface LeaderboardPodiumProps {
  users: LeaderboardUser[];
  unit: string;
  currentUserId?: string;
  highlightedId: string | null;
}

const PODIUM_CONFIG = {
  1: {
    order: "sm:order-2",
    height: "sm:h-[172px]",
    avatarSize: "h-14 w-14 sm:h-24 sm:w-24",
    ring: "ring-4 ring-[#facc15]",
    glow: "shadow-[0_0_50px_rgba(250,204,21,0.35)]",
    medal: "👑",
    barGradient: "from-[#facc15] via-[#fbbf24] to-[#f59e0b]",
    labelColor: "text-[#facc15]",
  },
  2: {
    order: "sm:order-1",
    height: "sm:h-[130px]",
    avatarSize: "h-14 w-14 sm:w-[72px] sm:h-[72px]",
    ring: "ring-4 ring-[#cbd5e1]",
    glow: "shadow-[0_0_35px_rgba(203,213,225,0.25)]",
    medal: "🥈",
    barGradient: "from-[#cbd5e1] via-[#e2e8f0] to-[#94a3b8]",
    labelColor: "text-[#cbd5e1]",
  },
  3: {
    order: "sm:order-3",
    height: "sm:h-[100px]",
    avatarSize: "h-14 w-14 sm:w-[72px] sm:h-[72px]",
    ring: "ring-4 ring-[#f97316]",
    glow: "shadow-[0_0_35px_rgba(249,115,22,0.25)]",
    medal: "🥉",
    barGradient: "from-[#f97316] via-[#fb923c] to-[#ea580c]",
    labelColor: "text-[#f97316]",
  },
} as const;

export default function LeaderboardPodium({
  users,
  unit,
  currentUserId,
  highlightedId,
}: LeaderboardPodiumProps) {
  const [first, second, third] = users;

  if (!first) return null;

  const podiumUsers = [
    { user: first, rank: 1 as const },
    second && { user: second, rank: 2 as const },
    third && { user: third, rank: 3 as const },
  ].filter(Boolean) as {
    user: LeaderboardUser;
    rank: 1 | 2 | 3;
  }[];

  return (
    <div className="mb-10 flex flex-col items-stretch gap-3 sm:mb-14 sm:flex-row sm:items-end sm:justify-center sm:gap-3">
      {podiumUsers.map(({ user, rank }) => {
        const config = PODIUM_CONFIG[rank];
        const isCurrentUser = user.id === currentUserId;
        const isHighlighted = user.id === highlightedId;

        return (
          <div
            key={user.id}
            id={`leaderboard-user-${user.id}`}
            className={`relative flex w-full scroll-mt-24 flex-col items-center sm:w-[180px] ${config.order}`}
          >
            <Link
              href={`/profile/${user.username}`}
              aria-label={`مشاهده پروفایل ${user.name}`}
              className="absolute inset-0 z-10"
            />

            <div
              className={`
                relative mb-3 flex w-full flex-col gap-3
                rounded-2xl border bg-white/[0.02] px-4 py-3.5
                transition-all duration-500
                sm:mb-4 sm:items-center sm:gap-2 sm:py-4
                ${
                  isHighlighted
                    ? "border-blue shadow-[0_0_0_4px_rgba(23,105,255,0.2)]"
                    : "border-border"
                }
              `}
            >
              {isCurrentUser && (
                <span className="absolute -top-2.5 right-1/2 translate-x-1/2 rounded-full bg-blue px-2.5 py-0.5 text-[10px] font-bold text-white shadow-md">
                  شما
                </span>
              )}

              <div className="pointer-events-none relative z-10 flex items-center gap-3 sm:flex-col sm:gap-2">
                <div
                  className={`relative shrink-0 overflow-hidden rounded-full ${config.avatarSize} ${config.ring} ${config.glow}`}
                >
                  <Avatar src={user.avatarUrl} name={user.name} />
                </div>

                <span className="hidden text-3xl sm:block">{config.medal}</span>

                <div className="flex min-w-0 flex-1 flex-col sm:flex-none sm:items-center">
                  <div className="flex min-w-0 items-center gap-1.5 sm:justify-center">
                    <span className="text-base leading-none sm:hidden">
                      {config.medal}
                    </span>

                    <p className="min-w-0 flex-1 truncate text-sm font-bold text-foreground sm:max-w-[140px] sm:flex-none sm:text-center sm:text-base">
                      {user.name}
                    </p>
                  </div>

                  <p className="truncate font-mono text-[11px] text-muted sm:max-w-[140px] sm:text-center">
                    @{user.username}
                  </p>
                </div>

                <div
                  className={`flex shrink-0 items-center gap-1 rounded-lg border border-border bg-white/[0.03] px-2.5 py-1 text-sm font-extrabold sm:rounded-none sm:border-none sm:bg-transparent sm:px-0 sm:py-0 ${config.labelColor}`}
                >
                  <span>{user.value}</span>
                  <span className="text-[10px] font-medium opacity-80">
                    {unit}
                  </span>
                </div>
              </div>

              {(user.githubUrl || user.portfolioUrl) && (
                <div className="relative z-20 flex items-center justify-center gap-4 sm:mt-1">
                  {user.githubUrl && (
                    <a
                      href={user.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`GitHub ${user.username}`}
                      title="GitHub"
                      onClick={(event) => event.stopPropagation()}
                      className="text-muted transition-colors hover:text-foreground"
                    >
                      <FaGithub size={17} />
                    </a>
                  )}

                  {user.portfolioUrl && (
                    <a
                      href={user.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Portfolio ${user.username}`}
                      title="Portfolio"
                      onClick={(event) => event.stopPropagation()}
                      className="text-muted transition-colors hover:text-blue"
                    >
                      <Globe size={17} />
                    </a>
                  )}
                </div>
              )}
            </div>

            <div
              className={`
                relative z-10 pointer-events-none hidden w-full overflow-hidden rounded-t-xl bg-gradient-to-b sm:block
                ${config.barGradient} ${config.height}
              `}
            >
              <div className="absolute inset-x-0 top-0 h-px bg-white/40" />
              <span className="absolute inset-x-0 top-3 text-center text-2xl font-black text-black/25">
                {rank}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
