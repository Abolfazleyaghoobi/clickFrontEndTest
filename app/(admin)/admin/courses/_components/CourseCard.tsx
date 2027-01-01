import Link from "next/link";
import { FiBookOpen, FiChevronLeft, FiLayers } from "react-icons/fi";
import type { Course } from "../_types/course.types";
import CourseActions from "./CourseActions";

interface CourseCardProps {
  course: Course;
  onDeleted: (courseId: string) => void;
}

export default function CourseCard({ course, onDeleted }: CourseCardProps) {
  return (
    <article className="group relative overflow-hidden rounded-[26px] border border-white/[0.07] bg-white/[0.025] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-blue/20 hover:bg-white/[0.04]">
      <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-blue/10 blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative h-40 overflow-hidden bg-navy">
        {course.image ? (
          <img
            src={course.image}
            alt={course.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="relative flex h-full items-center justify-center">
            <div className="absolute h-28 w-28 rounded-full bg-blue/10 blur-3xl" />
            <FiBookOpen size={42} className="relative text-white/15" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-navy-dark via-transparent to-transparent" />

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
          <h2 className="text-xl font-bold text-white">{course.title}</h2>
        </div>
      </div>

      <div className="relative p-5">
        <div className="flex items-start gap-2">
          <p className="line-clamp-2 min-h-12 flex-1 text-sm leading-6 text-muted">
            {course.description}
          </p>

          <CourseActions
            courseId={course.id}
            onDeleted={() => onDeleted(course.id)}
          />
        </div>

        <div className="mt-5 flex items-center gap-4 border-t border-white/[0.06] pt-4">
          <div className="flex items-center gap-2 text-xs text-muted">
            <FiLayers size={15} className="text-sky" />
            <span>{course.stepsCount} قدم</span>
          </div>

          <div className="h-1 w-1 rounded-full bg-white/20" />

          <span className="text-xs text-muted">
            {course.pathIds.length} مسیر
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {course.pathIds.map((path) => (
            <span
              key={path}
              className="rounded-lg border border-white/[0.06] bg-white/[0.025] px-2.5 py-1 text-[11px] text-muted"
            >
              {path}
            </span>
          ))}
        </div>

        <Link
          href={`/admin/courses/${course.id}`}
          className="mt-4 flex h-11 items-center justify-center gap-2 rounded-xl border border-blue/20 bg-blue/[0.08] text-sm font-medium text-sky transition-all duration-200 hover:border-blue/40 hover:bg-blue/15 active:scale-[0.98]"
        >
          مدیریت دوره
          <FiChevronLeft size={17} />
        </Link>
      </div>
    </article>
  );
}
