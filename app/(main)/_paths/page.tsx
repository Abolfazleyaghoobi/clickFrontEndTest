import Link from "next/link";

import PathGrid from "./_components/PathGrid";
import { getPaths, getPathCourses } from "./_services/paths.service";

export const dynamic = "force-dynamic";

export default async function PathsPage() {
  const allPaths = await getPaths();
  const paths = allPaths.filter((p) => p.isPublished);

  const counts = await Promise.all(
    paths.map(async (path) => {
      const courses = await getPathCourses(path.id);
      const published = courses.filter((c) => c.course.isPublished);
      return [path.id, published.length] as const;
    }),
  );
  const courseCounts = Object.fromEntries(counts);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
      <div className="mb-8 flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="transition-colors hover:text-white">
          خانه
        </Link>
        <span className="text-white/20">/</span>
        <span className="text-white/60">مسیرها</span>
      </div>

      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
          مسیر یادگیری خودت را انتخاب کن
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-muted">
          هر مسیر مجموعه‌ای از دوره‌هاست که قدم‌به‌قدم تو را از مفاهیم پایه به
          سمت ساخت پروژه‌های واقعی می‌برد.
        </p>
      </header>

      {paths.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/[0.09] bg-white/[0.015] px-6 py-16 text-center">
          <h3 className="text-sm font-bold text-white">
            هنوز مسیری منتشر نشده
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-muted">
            به‌زودی مسیرهای جدید اضافه می‌شوند.
          </p>
        </div>
      ) : (
        <PathGrid paths={paths} courseCounts={courseCounts} />
      )}
    </main>
  );
}
