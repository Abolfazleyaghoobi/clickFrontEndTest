export type Path = {
  id: string;
  key: string;
  title: string;
  description: string;
  image: string | null;
  isPublished: boolean;
  coursesCount: number;
  createdAt: string;
  updatedAt: string;
};

export type PathFilter = "all" | "published" | "draft";

// ---------- Course types ----------

export type Course = {
  id: string;
  title: string;
  description: string;
  image: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

// آیتم اتصال دوره به مسیر (از get_course_path)
export type PathCourse = {
  id: string; // coursePathListId — برای حذف و جابجایی لازمه
  numberSort: number; // ترتیب
  course: Course;
};
