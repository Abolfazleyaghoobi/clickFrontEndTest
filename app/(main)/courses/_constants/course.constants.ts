import type { CourseSort } from "../_types/course.types";

export const SORT_OPTIONS: { value: CourseSort; label: string }[] = [
  { value: "newest", label: "جدیدترین" },
  { value: "oldest", label: "قدیمی‌ترین" },
  { value: "steps", label: "بیشترین قدم" },
];
