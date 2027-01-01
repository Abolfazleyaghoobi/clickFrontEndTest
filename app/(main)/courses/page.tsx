import type { Metadata } from "next";
import Link from "next/link";

import CourseGrid from "./_components/CourseGrid";
import CourseHero from "./_components/CourseHero";
import { getCourses } from "./_services/courses.service";

export const metadata: Metadata = {
  title: "دوره‌های آموزشی | Click University",
  description: "دوره‌های قدم‌به‌قدم و پروژه‌محور",
};

export default async function CoursesPage() {
  const courses = await getCourses();

  const stepsCount = courses.reduce(
    (sum, course) => sum + course.stepsCount,
    0,
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      <nav
        aria-label="مسیر صفحه"
        className="mb-5 flex items-center gap-2 text-xs text-muted sm:mb-7"
      >
        <Link href="/" className="transition-colors hover:text-white">
          خانه
        </Link>

        <span className="text-white/20">/</span>

        <span className="text-white/70">دوره‌ها</span>
      </nav>

      <CourseHero coursesCount={courses.length} stepsCount={stepsCount} />

      <CourseGrid courses={courses} />
    </div>
  );
}
