import { HiOutlineStar } from "react-icons/hi2";

interface LevelBadgeProps {
  level: number;
}

export default function LevelBadge({ level }: LevelBadgeProps) {
  return (
    <span className="absolute -bottom-1 -left-1 flex items-center gap-1 rounded-full border-2 border-white bg-gradient-to-l from-blue to-sky px-2.5 py-1 text-xs font-semibold text-white shadow-md">
      <HiOutlineStar className="h-3.5 w-3.5" />
      لول {level}
    </span>
  );
}
