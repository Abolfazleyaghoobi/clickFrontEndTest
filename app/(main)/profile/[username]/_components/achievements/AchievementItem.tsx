import { HiLockClosed } from "react-icons/hi2";
import type { Achievement } from "../../_types/profile";

export default function AchievementItem({
  title,
  description,
  icon: Icon,
  unlocked,
}: Achievement) {
  return (
    <div className="group relative flex flex-col items-center gap-2 text-center">
      <div
        className={`relative flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:-translate-y-1 sm:h-16 sm:w-16 ${
          unlocked
            ? "bg-gradient-to-b from-blue to-sky shadow-lg shadow-blue/30"
            : "bg-border"
        }`}
      >
        <Icon
          className={`h-7 w-7 ${unlocked ? "text-white" : "text-muted/60"}`}
        />
        {!unlocked && (
          <span className="absolute -bottom-1 -left-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-background bg-muted text-white">
            <HiLockClosed className="h-2.5 w-2.5" />
          </span>
        )}
      </div>

      <div>
        <p
          className={`text-xs font-medium ${
            unlocked ? "text-foreground" : "text-muted/70"
          }`}
        >
          {title}
        </p>
        <p className="mt-0.5 hidden text-[11px] leading-5 text-muted sm:block">
          {description}
        </p>
      </div>
    </div>
  );
}
