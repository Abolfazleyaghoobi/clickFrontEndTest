import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Course } from "../_types/course.types";

export default function CourseDetailHero({ course }: { course: Course }) {
  return (
    <header>
      <nav
        aria-label="breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted"
      >
        <Link href="/courses" className="transition hover:text-white">
          دوره‌ها
        </Link>

        <ChevronLeft className="size-3.5 text-white/20" />

        <span className="min-w-0 truncate text-white/70">{course.title}</span>
      </nav>

      <h1 className="text-2xl font-black leading-snug tracking-tight sm:text-4xl sm:leading-tight">
        {course.title}
      </h1>

      <p className="mt-4 text-sm leading-8 text-muted sm:text-base sm:leading-9">
        {course.description}
      </p>
    </header>
  );
}
