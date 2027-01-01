"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FiBookOpen,
  FiChevronLeft,
  FiLayers,
  FiLoader,
  FiPlus,
  FiRefreshCw,
} from "react-icons/fi";

import CoursesToolbar from "./_components/CoursesToolbar";
import CourseActions from "./_components/CourseActions";
import { getCourses } from "./_services/courses.service";
import type { Course, Filter } from "./_types/course.types";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  // Initial data fetching
  useEffect(() => {
    let cancelled = false;

    getCourses()
      .then((data) => {
        if (!cancelled) {
          setCourses(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "دریافت دوره‌ها ناموفق بود",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Reload courses manually
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getCourses();
      setCourses(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "دریافت دوره‌ها ناموفق بود",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Remove deleted course without refreshing the page
  const handleCourseDeleted = useCallback((courseId: Course["id"]) => {
    setCourses((current) => current.filter((course) => course.id !== courseId));
  }, []);

  // Search and filter
  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesSearch =
        !query ||
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query);

      const matchesFilter =
        filter === "all" ||
        (filter === "published" && course.isPublished) ||
        (filter === "draft" && !course.isPublished);

      return matchesSearch && matchesFilter;
    });
  }, [courses, search, filter]);

  const publishedCount = courses.filter((course) => course.isPublished).length;

  const draftCount = courses.length - publishedCount;

  return (
    <main className="min-h-[100dvh] bg-background text-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 pb-10 sm:px-7 sm:py-8 sm:pb-12 lg:px-10">
        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04] text-sky backdrop-blur-xl">
                  <FiBookOpen size={22} />
                </div>

                <div className="min-w-0">
                  <h1 className="text-2xl font-bold tracking-tight">دوره‌ها</h1>
                  <p className="mt-1 text-sm text-muted">
                    مدیریت دوره‌ها و محتوای آموزشی
                  </p>
                </div>
              </div>
            </div>

            <Link
              href="/admin/courses/create"
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue px-5 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(23,105,255,0.2)] transition-all duration-200 hover:bg-sky active:scale-[0.97] md:w-auto"
            >
              <FiPlus size={18} />
              ایجاد دوره
            </Link>
          </div>

          {/* Statistics */}
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4 backdrop-blur-xl">
              <p className="text-xs text-muted">کل دوره‌ها</p>
              <p className="mt-2 text-xl font-bold">{courses.length}</p>
            </div>

            <div className="rounded-2xl border border-emerald-400/[0.08] bg-emerald-400/[0.025] p-4 backdrop-blur-xl">
              <p className="text-xs text-muted">منتشر شده</p>
              <p className="mt-2 text-xl font-bold text-emerald-300">
                {publishedCount}
              </p>
            </div>

            <div className="col-span-2 rounded-2xl border border-amber-400/[0.08] bg-amber-400/[0.025] p-4 backdrop-blur-xl sm:col-span-1">
              <p className="text-xs text-muted">پیش‌نویس</p>
              <p className="mt-2 text-xl font-bold text-amber-300">
                {draftCount}
              </p>
            </div>
          </div>
        </header>

        {/* Toolbar */}
        <CoursesToolbar
          search={search}
          filter={filter}
          onSearchChange={setSearch}
          onFilterChange={setFilter}
        />

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[420px] items-center justify-center rounded-[28px] border border-white/[0.06] bg-white/[0.02]">
            <div className="flex items-center gap-3 text-muted">
              <FiLoader className="animate-spin" size={20} />
              در حال دریافت دوره‌ها...
            </div>
          </div>
        ) : error ? (
          /* Error */
          <div className="flex min-h-[420px] flex-col items-center justify-center gap-4 rounded-[28px] border border-rose-400/20 bg-rose-400/[0.03] px-5 text-center">
            <p className="text-sm text-rose-300">{error}</p>

            <button
              type="button"
              onClick={load}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-white/[0.07] px-4 text-sm text-white/80 transition hover:bg-white/[0.05] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FiRefreshCw size={15} />
              تلاش مجدد
            </button>
          </div>
        ) : filteredCourses.length > 0 ? (
          /* Courses */
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => (
              <article
                key={course.id}
                className="group relative overflow-hidden rounded-[26px] border border-white/[0.07] bg-white/[0.025] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-blue/20 hover:bg-white/[0.04]"
              >
                <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-blue/10 blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                {/* Course Image */}
                <div className="relative h-40 overflow-hidden bg-navy">
                  {course.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={course.image}
                      alt={course.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="relative flex h-full items-center justify-center">
                      <FiBookOpen size={42} className="text-white/15" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-navy-dark via-transparent to-transparent" />

                  {/* Publication Status */}
                  <div className="absolute right-4 top-4">
                    <span
                      className={`rounded-full border px-3 py-1 text-[11px] backdrop-blur-md ${
                        course.isPublished
                          ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                          : "border-amber-400/20 bg-amber-400/10 text-amber-300"
                      }`}
                    >
                      {course.isPublished ? "منتشر شده" : "پیش‌نویس"}
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4">
                    <h2 className="text-xl font-bold text-white">
                      {course.title}
                    </h2>
                  </div>
                </div>

                {/* Course Details */}
                <div className="relative p-5">
                  <div className="flex items-start gap-2">
                    <p className="line-clamp-2 min-h-12 min-w-0 flex-1 text-sm leading-6 text-muted">
                      {course.description}
                    </p>

                    <div className="[&_button]:cursor-pointer [&_a]:cursor-pointer">
                      <CourseActions
                        courseId={course.id}
                        onDeleted={() => handleCourseDeleted(course.id)}
                      />
                    </div>
                  </div>

                  {/* Steps Count */}
                  <div className="mt-5 flex items-center gap-4 border-t border-white/[0.06] pt-4">
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <FiLayers size={15} className="text-sky" />
                      <span>{course.stepsCount} قدم</span>
                    </div>
                  </div>

                  {/* Manage Course */}
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="mt-4 flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-blue/20 bg-blue/[0.08] text-sm font-medium text-sky transition-all duration-200 hover:border-blue/40 hover:bg-blue/15 active:scale-[0.98]"
                  >
                    مدیریت دوره
                    <FiChevronLeft size={17} />
                  </Link>
                </div>
              </article>
            ))}
          </section>
        ) : (
          /* Empty State */
          <section className="flex min-h-[420px] items-center justify-center rounded-[28px] border border-white/[0.06] bg-white/[0.02]">
            <div className="px-5 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.04] text-muted">
                <FiBookOpen size={26} />
              </div>

              <h2 className="mt-5 text-lg font-semibold text-white">
                دوره‌ای پیدا نشد
              </h2>

              <p className="mt-2 text-sm text-muted">
                عبارت جستجو یا فیلتر انتخابی را تغییر بده.
              </p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
