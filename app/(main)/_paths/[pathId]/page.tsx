import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiBookOpen, FiCheckCircle } from "react-icons/fi";

import { getPathById, getPathCourses } from "../_services/paths.service";
import { toFa } from "../../courses/_utils/course.utils";

type Props = {
  params: Promise<{ pathId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pathId } = await params;
  const path = await getPathById(pathId);

  if (!path) {
    return { title: "مسیر پیدا نشد | Click University" };
  }

  return {
    title: `${path.title} | Click University`,
    description: path.description,
  };
}

export default async function PathDetailPage({ params }: Props) {
  const { pathId } = await params;
  const path = await getPathById(pathId);

  if (!path) notFound();

  const allCourses = await getPathCourses(path.id);
  const pathCourses = allCourses.filter((item) => item.course.isPublished);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pt-10">
      {" "}
      {/* Breadcrumb */}
      <nav className="mb-7 flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="transition-colors hover:text-white">
          خانه
        </Link>
        <span className="text-white/20">/</span>
        <Link href="/paths" className="transition-colors hover:text-white">
          مسیرها
        </Link>
        <span className="text-white/20">/</span>
        <span className="truncate text-white/60">{path.title}</span>
      </nav>
      {/* Path Header */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[rgba(12,14,18,0.96)]">
        {path.image && (
          <div className="relative h-48 overflow-hidden sm:h-64 lg:h-[320px]">
            <img
              src={path.image}
              alt={path.title}
              className="size-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e12]/70 via-transparent to-black/10" />
          </div>
        )}

        <div className="px-5 py-7 sm:px-8 sm:py-9">
          <p dir="ltr" className="text-xs text-sky/75">
            {path.key}
          </p>

          <h1 className="mt-3 text-2xl font-black leading-relaxed text-white sm:text-3xl">
            {path.title}
          </h1>

          {path.description && (
            <p className="mt-3 w-full max-w-3xl whitespace-normal break-words text-sm leading-8 text-muted">
              {path.description}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/[0.07] pt-5">
            <div className="flex items-center gap-2.5">
              <FiBookOpen className="size-4 text-sky" />
              <span className="text-sm font-bold text-white">
                {toFa(pathCourses.length)}
              </span>
              <span className="text-xs text-muted">دوره آموزشی</span>
            </div>
          </div>
        </div>
      </section>
      {/* Courses */}
      <section className="mt-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white sm:text-xl">
            دوره‌های این مسیر
          </h2>

          <span className="text-xs text-muted">
            {toFa(pathCourses.length)} دوره
          </span>
        </div>

        {pathCourses.length > 0 ? (
          <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.015]">
            {pathCourses.map((item, index) => {
              const course = item.course;

              return (
                <Link
                  key={item.id}
                  href={`/courses/${course.id}`}
                  className="group flex items-center gap-4 border-b border-white/[0.06] px-4 py-5 transition-colors last:border-b-0 hover:bg-white/[0.025] sm:px-6"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-xs font-bold tabular-nums text-white/40 transition-colors group-hover:bg-sky/[0.08] group-hover:text-sky">
                    {toFa(index + 1)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-white transition-colors group-hover:text-sky sm:text-base">
                      {course.title}
                    </h3>

                    {course.description && (
                      <p className="mt-1.5 line-clamp-1 text-xs text-muted">
                        {course.description}
                      </p>
                    )}

                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-emerald-400/65">
                      <FiCheckCircle className="size-3" />
                      منتشر شده
                    </div>
                  </div>

                  <FiArrowLeft className="size-4 shrink-0 text-white/25 transition-all group-hover:-translate-x-1 group-hover:text-sky" />
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/[0.09] bg-white/[0.015] px-5 py-16 text-center">
            <FiBookOpen className="mx-auto size-7 text-white/25" />

            <h3 className="mt-4 text-sm font-bold text-white">
              هنوز دوره‌ای در این مسیر نیست
            </h3>

            <p className="mt-2 text-xs text-muted">
              به‌زودی دوره‌های جدید اضافه می‌شوند.
            </p>

            <Link
              href="/courses"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-black transition hover:bg-sky"
            >
              مشاهده دوره‌ها
              <FiArrowLeft className="size-3.5" />
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
