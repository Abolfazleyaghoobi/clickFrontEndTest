interface CoursesStatsProps {
  total: number;
  published: number;
  drafts: number;
}

export default function CoursesStats({
  total,
  published,
  drafts,
}: CoursesStatsProps) {
  return (
    <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4 backdrop-blur-xl">
        <p className="text-xs text-muted">کل دوره‌ها</p>
        <p className="mt-2 text-xl font-bold">{total}</p>
      </div>

      <div className="rounded-2xl border border-emerald-400/[0.08] bg-emerald-400/[0.025] p-4 backdrop-blur-xl">
        <p className="text-xs text-muted">منتشر شده</p>
        <p className="mt-2 text-xl font-bold text-emerald-300">{published}</p>
      </div>

      <div className="col-span-2 rounded-2xl border border-amber-400/[0.08] bg-amber-400/[0.025] p-4 backdrop-blur-xl sm:col-span-1">
        <p className="text-xs text-muted">پیش‌نویس</p>
        <p className="mt-2 text-xl font-bold text-amber-300">{drafts}</p>
      </div>
    </div>
  );
}
