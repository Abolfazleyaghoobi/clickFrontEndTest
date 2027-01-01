"use client";

import { useMemo, useState } from "react";
import { FiSearch } from "react-icons/fi";

import type { Course, CourseSort } from "../_types/course.types";
import { filterCourses, sortCourses, toFa } from "../_utils/course.utils";

import CourseCard from "./CourseCard";
import CourseFilters from "./CourseFilters";
import SearchCourses from "./SearchCourses";

export default function CourseGrid({ courses }: { courses: Course[] }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<CourseSort>("newest");

  const visible = useMemo(() => {
    const filtered = filterCourses(courses, search);

    return sortCourses(filtered, sort);
  }, [courses, search, sort]);

  const resetAll = () => {
    setSearch("");
    setSort("newest");
  };

  const hasActiveFilters = sort !== "newest";

  return (
    <section>
      {/* Search + Sort */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:w-[420px]">
          <SearchCourses value={search} onChange={setSearch} />
        </div>

        <div className="w-full sm:w-auto">
          <CourseFilters
            sort={sort}
            onSortChange={setSort}
            onReset={resetAll}
            hasActiveFilters={hasActiveFilters}
          />
        </div>
      </div>

      {/* Result count */}
      <p className="mb-4 mt-6 text-xs text-muted">
        {toFa(visible.length)} دوره
      </p>

      {/* Courses */}
      {visible.length > 0 ? (
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2 lg:gap-5">
          {visible.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/[0.1] px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-white/[0.04] text-white/40">
            <FiSearch className="size-6" />
          </span>

          <h3 className="mt-4 text-base font-bold">دوره‌ای پیدا نشد</h3>

          <p className="mt-1.5 text-xs text-muted">
            عبارت دیگری را جستجو کن یا مرتب‌سازی را بازنشانی کن.
          </p>

          <button
            type="button"
            onClick={resetAll}
            className="mt-5 h-10 rounded-xl bg-white px-5 text-xs font-medium text-black transition hover:bg-white/90 active:scale-[0.98]"
          >
            پاک کردن
          </button>
        </div>
      )}
    </section>
  );
}
