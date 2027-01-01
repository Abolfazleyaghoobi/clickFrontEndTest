import Link from "next/link";
import { ArrowLeft, Calendar, Layers } from "lucide-react";
import type { Course } from "../_types/course.types";
import { formatDate, toFa } from "../_utils/course.utils";
import CourseGallery from "./CourseGallery";

export default function CourseSidebar({ course }: { course: Course }) {
  const rows = [
    { icon: Layers, label: "تعداد قدم‌ها", value: toFa(course.steps.length) },
    {
      icon: Calendar,
      label: "تاریخ انتشار",
      value: formatDate(course.createdAt),
    },
  ];

  return (
    <aside className="lg:sticky lg:top-24">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-white/[0.07] bg-white/[0.03] p-3 backdrop-blur-xl lg:max-w-none">
        <CourseGallery images={course.images} title={course.title} />

        <div className="px-1.5 pb-1.5 pt-4">
          {/* <Link
            href={`/courses/${course.id}/learn`}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky text-sm font-bold text-black transition hover:brightness-110 active:scale-[0.99]"
          >
            شروع یادگیری
            <ArrowLeft className="size-4" />
          </Link> */}

          <ul className="mt-3 divide-y divide-white/[0.05]">
            {rows.map(({ icon: Icon, label, value }) => (
              <li
                key={label}
                className="flex items-center justify-between gap-3 py-3 text-xs"
              >
                <span className="flex shrink-0 items-center gap-2.5 text-muted">
                  <Icon className="size-4 text-sky" />
                  {label}
                </span>

                <span className="min-w-0 truncate font-semibold text-white/90">
                  {value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
