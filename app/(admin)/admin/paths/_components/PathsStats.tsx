import { BookOpen, CheckCircle2, Layers3 } from "lucide-react";
import type { Path } from "../_types/path.types";

type Props = {
  paths: Path[];
};

export default function PathsStats({ paths }: Props) {
  const published = paths.filter((path) => path.isPublished).length;

  const courses = paths.reduce((total, path) => total + path.coursesCount, 0);

  const stats = [
    {
      label: "کل مسیرها",
      value: paths.length,
      icon: Layers3,
      iconStyle: "bg-blue/10 text-blue",
    },
    {
      label: "مسیرهای منتشرشده",
      value: published,
      icon: CheckCircle2,
      iconStyle: "bg-sky/10 text-sky",
    },
    {
      label: "دوره‌های متصل",
      value: courses,
      icon: BookOpen,
      iconStyle: "bg-indigo-400/10 text-indigo-300",
    },
  ];

  return (
    <section
      aria-label="آمار مسیرها"
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="flex min-h-[112px] items-center gap-4 rounded-2xl border border-border bg-navy p-4 transition hover:border-blue/35 hover:bg-navy/90 sm:p-5"
          >
            <div
              className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${stat.iconStyle}`}
            >
              <Icon className="size-5" strokeWidth={1.8} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-muted">{stat.label}</p>

              <p className="mt-1 text-2xl font-bold tracking-tight text-white">
                {stat.value.toLocaleString("fa-IR")}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
