import type { Course, PathCourse } from "../_types/path.types";

type ApiCourse = {
  id: number | string;
  title: string;
  description: string;
  image_ulr?: string | null;
  image_url?: string | null;
  is_published: "yes" | "no";
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

type ApiCoursePathItem = {
  id: number | string;
  numberSort: number;
  course: ApiCourse;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getApiUrl() {
  if (!API_URL) throw new Error("NEXT_PUBLIC_API_URL تنظیم نشده است.");
  return API_URL.replace(/\/$/, "");
}

function getBackendOrigin() {
  return new URL(getApiUrl()).origin;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`/api/backend${endpoint}`, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const text = await response.text();
  let result: unknown = {};
  try {
    result = text ? JSON.parse(text) : {};
  } catch {
    result = { message: text };
  }

  if (!response.ok) {
    const message =
      typeof result === "object" && result !== null && "message" in result
        ? String((result as { message: unknown }).message)
        : `خطای سرور: ${response.status}`;
    throw new Error(message);
  }

  return result as T;
}

function mapCourse(item: ApiCourse): Course {
  const imagePath = item.image_ulr ?? item.image_url ?? null;
  return {
    id: String(item.id),
    title: item.title,
    description: item.description,
    image: imagePath ? new URL(imagePath, getBackendOrigin()).toString() : null,
    isPublished: item.is_published === "yes",
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}

/* ------------------------- Public API ------------------------- */

export async function getAllCourses(): Promise<Course[]> {
  const result = await request<{
    success?: boolean;
    body?: ApiCourse[];
    message?: ApiCourse[];
  }>("/course/getAll_course");

  const list = result.body ?? result.message ?? [];
  if (!Array.isArray(list)) {
    throw new Error("ساختار پاسخ دریافت دوره‌ها معتبر نیست.");
  }

  return list.filter((c) => c.deleted_at === null).map(mapCourse);
}

/**
 * دریافت دوره‌های یک مسیر.
 * طبق کد بک‌اند:
 *   POST /api/course_path/get_course_path
 *   body: { pathId: number }
 *   پاسخ: آرایه مستقیم [{ id, numberSort, course }]
 */
export async function getPathCourses(pathId: string): Promise<PathCourse[]> {
  try {
    const result = await request<ApiCoursePathItem[]>(
      "/course_path/get_course_path",
      {
        method: "POST",
        body: JSON.stringify({ pathId: Number(pathId) }),
      },
    );

    const flat = Array.isArray(result) ? result.filter(Boolean) : [];

    return flat
      .filter((item) => item.course && item.course.deleted_at === null)
      .map((item) => ({
        id: String(item.id),
        numberSort: item.numberSort,
        course: mapCourse(item.course),
      }))
      .sort((a, b) => a.numberSort - b.numberSort);
  } catch (err) {
    // اگه بک‌اند "Not data" برگردوند (یعنی دوره‌ای نیست)، آرایه خالی برگردون
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("Not data") || msg.includes("not found")) {
      return [];
    }
    throw err;
  }
}

/**
 * افزودن دوره به مسیر.
 * طبق کد بک‌اند:
 *   POST /api/course_path/add_course
 *   body: { pathId, courseId, number_course_tutorial }
 */
export async function addCourseToPath(params: {
  pathId: string;
  courseId: string;
  numberSort: number;
}): Promise<void> {
  await request("/course_path/add_course", {
    method: "POST",
    body: JSON.stringify({
      pathId: Number(params.pathId),
      courseId: Number(params.courseId),
      number_course_tutorial: params.numberSort,
    }),
  });
}

/**
 * حذف دوره از مسیر.
 * طبق کد بک‌اند:
 *   DELETE /api/course_path/delete_course_path
 *   body: { coursePathListId: number }
 */
export async function removeCourseFromPath(
  coursePathListId: string,
): Promise<void> {
  await request("/course_path/delete_course_path", {
    method: "DELETE",
    body: JSON.stringify({ coursePathListId: Number(coursePathListId) }),
  });
}

/**
 * جابجایی دو دوره در مسیر.
 * طبق کد بک‌اند:
 *   POST /api/course_path/change_course_path
 *   body: { fristID: number, secondID: number }
 */
export async function swapPathCourses(
  firstId: string,
  secondId: string,
): Promise<void> {
  await request("/course_path/change_course_path", {
    method: "POST",
    body: JSON.stringify({
      fristID: Number(firstId),
      secondID: Number(secondId),
    }),
  });
}
