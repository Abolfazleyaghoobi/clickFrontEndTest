import Link from "next/link";
import { Globe } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import type { LeaderboardUser } from "../_types/leaderboard";
import Avatar from "./Avatar";

interface LeaderboardRowProps extends LeaderboardUser {
  rank: number;
  unit: string;
  isCurrentUser: boolean;
  isHighlighted: boolean;
}

export default function LeaderboardRow({
  rank,
  id,
  name,
  username,
  avatarUrl,
  githubUrl,
  portfolioUrl,
  value,
  unit,
  isCurrentUser,
  isHighlighted,
}: LeaderboardRowProps) {
  return (
    <div
      id={`leaderboard-user-${id}`}
      className={`group relative flex scroll-mt-24 items-center gap-3 overflow-hidden rounded-2xl border bg-white/[0.015] px-4 py-3.5 transition-all duration-500 hover:border-blue/25 hover:bg-white/[0.03] sm:gap-4 sm:px-5 sm:py-4 ${
        isHighlighted
          ? "border-blue shadow-[0_0_0_4px_rgba(23,105,255,0.2)]"
          : "border-border"
      }`}
    >
      <Link
        href={`/profile/${username}`}
        aria-label={`مشاهده پروفایل ${name}`}
        className="absolute inset-0 z-0"
      />

      <span className="absolute inset-y-0 right-0 w-[3px] scale-y-0 bg-gradient-to-b from-blue to-sky transition-transform duration-300 group-hover:scale-y-100" />

      <span className="w-7 shrink-0 text-center font-mono text-sm font-bold tabular-nums text-muted/70 sm:w-8">
        {String(rank).padStart(2, "0")}
      </span>

      <div className="pointer-events-none relative z-10 h-11 w-11 shrink-0 overflow-hidden rounded-full ring-1 ring-border sm:h-12 sm:w-12">
        <Avatar src={avatarUrl} name={name} />
      </div>

      <div className="pointer-events-none relative z-10 flex min-w-0 flex-1 flex-col">
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate text-sm font-semibold text-foreground sm:text-[15px]">
            {name}
          </p>

          {isCurrentUser && (
            <span className="shrink-0 rounded-full bg-blue/15 px-2 py-0.5 text-[10px] font-bold text-blue">
              شما
            </span>
          )}
        </div>

        <p className="truncate font-mono text-[11px] text-muted">@{username}</p>

        {(githubUrl || portfolioUrl) && (
          <div className="pointer-events-auto relative z-20 mt-2 flex items-center gap-3">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`GitHub ${username}`}
                title="GitHub"
                onClick={(event) => event.stopPropagation()}
                className="text-muted transition-colors hover:text-foreground"
              >
                <FaGithub size={15} />
              </a>
            )}

            {portfolioUrl && (
              <a
                href={portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Portfolio ${username}`}
                title="Portfolio"
                onClick={(event) => event.stopPropagation()}
                className="text-muted transition-colors hover:text-blue"
              >
                <Globe size={15} />
              </a>
            )}
          </div>
        )}
      </div>

      <div className="pointer-events-none relative z-10 flex shrink-0 items-center gap-1 rounded-lg border border-border bg-white/[0.03] px-2.5 py-1">
        <span className="text-sm font-bold text-foreground">{value}</span>
        <span className="text-[10px] font-medium text-muted">{unit}</span>
      </div>
    </div>
  );
}
