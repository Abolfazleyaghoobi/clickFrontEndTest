import { UserRound } from "lucide-react";
import { Avatar as WinkfoldAvatar } from "@winkfold/avatars";
import LevelBadge from "./LevelBadge";

interface ProfileAvatarProps {
  avatarUrl: string | null;
  name: string;
  level: number;
}

export default function ProfileAvatar({
  avatarUrl,
  name,
  level,
}: ProfileAvatarProps) {
  return (
    <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 border-background bg-navy-dark">
        {avatarUrl?.startsWith("winkfold:") ? (
          <WinkfoldAvatar
            avatar={avatarUrl.slice("winkfold:".length).replace(":", "/")}
            size={112}
            shape="circle"
            className="h-full w-full"
          />
        ) : avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <UserRound
            className="h-11 w-11 text-sky/60 sm:h-14 sm:w-14"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        )}
      </div>

      <LevelBadge level={level} />
    </div>
  );
}
