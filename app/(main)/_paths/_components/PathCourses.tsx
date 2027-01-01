import CourseGrid from "../../courses/_components/CourseGrid";
import type { Course } from "../../courses/_types/course.types";

type Props = {
  courses: Course[];
};

export default function PathCourses({ courses }: Props) {
  return (
    <section>
      <div className="mb-6">
        <p className="text-xs text-blue-300">دوره‌های این مسیر</p>

        <h2 className="mt-2 text-2xl font-semibold text-white">دوره‌ها</h2>

        <p className="mt-2 text-sm text-white/30">
          دوره‌های این مسیر را برای شروع یادگیری انتخاب کن.
        </p>
      </div>

      <CourseGrid courses={courses} />
    </section>
  );
}
