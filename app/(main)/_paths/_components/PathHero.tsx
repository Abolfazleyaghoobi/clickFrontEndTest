import { ArrowLeft, Compass } from "lucide-react";

import type { Path, PathStats } from "../_types/path.types";

type Props = {
  path: Path;
  stats: PathStats;
};

export default function PathHero({ path, stats }: Props) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#090d14] px-6 py-10 md:px-10 md:py-14">
      <div
        className={`absolute inset-0 bg-gradient-to-br ${path.accent} opacity-60`}
      />

      <div className="absolute -right-32 -top-32 size-96 rounded-full bg-blue-500/[0.07] blur-3xl" />

      <div className="relative max-w-3xl">
        <div className="flex size-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] font-mono text-lg text-cyan-300">
          {path.icon}
        </div>

        <p className="mt-7 text-xs text-blue-300">مسیر یادگیری</p>

        <h1 className="mt-3 text-3xl font-bold text-white md:text-5xl">
          {path.title}
        </h1>

        <p className="mt-5 max-w-2xl text-sm leading-8 text-white/40 md:text-base">
          {path.description}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3">
            <strong className="block text-lg text-white">
              {stats.courses}
            </strong>

            <span className="text-[10px] text-white/25">دوره</span>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3">
            <strong className="block text-lg text-white">{stats.steps}</strong>

            <span className="text-[10px] text-white/25">مرحله</span>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3">
            <strong className="block text-lg text-white">
              {stats.projects}
            </strong>

            <span className="text-[10px] text-white/25">پروژه</span>
          </div>
        </div>

        <div className="mt-7 flex items-center gap-2 text-xs text-white/25">
          <Compass size={14} />
          مسیر یادگیری مرحله‌به‌مرحله
          <ArrowLeft size={14} />
        </div>
      </div>
    </section>
  );
}
