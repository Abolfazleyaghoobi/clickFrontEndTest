interface XpProgressProps {
  xp: number;
  xpToNextLevel: number;
}

export default function XpProgress({ xp, xpToNextLevel }: XpProgressProps) {
  const percent = Math.min(100, Math.round((xp / xpToNextLevel) * 100));

  return (
    <div className="w-full max-w-xs">
      <div className="mb-1 flex items-center justify-between text-xs text-muted">
        <span>تجربه</span>
        <span>
          {xp} / {xpToNextLevel}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-border">
        <div
          className="h-full rounded-full bg-gradient-to-l from-blue to-sky transition-[width] duration-700 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
