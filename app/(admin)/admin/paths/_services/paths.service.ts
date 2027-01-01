import type { Path } from "../_types/path.types";

type ApiPath = {
  id: number | string;
  key: string;
  title: string;
  description: string;
  image_ulr?: string | null;
  image_url?: string | null;
  is_published: "yes" | "no";
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

type ApiResponse<T> = {
  message: T;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getApiUrl() {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL تنظیم نشده است.");
  }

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
      ...options.headers,
    },
  });

  const responseText = await response.text();

  let result: unknown = {};

  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    result = { message: responseText };
  }

  if (!response.ok) {
    const errorMessage =
      typeof result === "object" && result !== null && "message" in result
        ? String(result.message)
        : `خطای سرور: ${response.status}`;

    throw new Error(errorMessage);
  }

  return result as T;
}

function mapPath(item: ApiPath): Path {
  const imagePath = item.image_ulr ?? item.image_url ?? null;

  return {
    id: String(item.id),
    key: item.key,
    title: item.title,
    description: item.description,
    image: imagePath ? new URL(imagePath, getBackendOrigin()).toString() : null,
    isPublished: item.is_published === "yes",
    coursesCount: 0,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}

/**
 * تعداد دوره‌های متصل به یک مسیر.
 * طبق کد بک‌اند:
 *   POST /api/course_path/get_course_path
 *   body: { pathId: number }
 *   پاسخ: آرایه مستقیم
 */
async function getPathCoursesCount(pathId: string): Promise<number> {
  try {
    const response = await fetch(`/api/backend/course_path/get_course_path`, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ pathId: Number(pathId) }),
    });

    if (!response.ok) return 0;

    const json = (await response.json()) as Array<{
      course?: { deleted_at: string | null } | null;
    }>;

    if (!Array.isArray(json)) return 0;

    return json.filter(
      (item) => item?.course && item.course.deleted_at === null,
    ).length;
  } catch {
    return 0;
  }
}

function createPathFormData(data: {
  key: string;
  title: string;
  description: string;
  isPublished: boolean;
  image?: File | null;
}) {
  const formData = new FormData();

  formData.append("key", data.key.trim());
  formData.append("title", data.title.trim());
  formData.append("description", data.description.trim());
  formData.append("is_published", data.isPublished ? "yes" : "no");

  if (data.image) {
    formData.append("image_url", data.image);
  }

  return formData;
}

export async function getPaths(): Promise<Path[]> {
  const result = await request<ApiResponse<ApiPath[]>>("/path/getAll");

  if (!Array.isArray(result.message)) {
    throw new Error("ساختار پاسخ دریافت مسیرها معتبر نیست.");
  }

  const rawPaths = result.message.filter((item) => item.deleted_at === null);

  const withCounts = await Promise.all(
    rawPaths.map(async (item) => {
      const mapped = mapPath(item);

      try {
        const count = await getPathCoursesCount(mapped.id);
        return { ...mapped, coursesCount: count };
      } catch {
        return mapped;
      }
    }),
  );

  return withCounts;
}

export async function getPath(pathId: string): Promise<Path | null> {
  const paths = await getPaths();

  return paths.find((path) => path.id === pathId) ?? null;
}

export async function createPath(data: {
  key: string;
  title: string;
  description: string;
  isPublished: boolean;
  image: File;
}): Promise<void> {
  const formData = createPathFormData(data);

  await request("/path/create", {
    method: "POST",
    body: formData,
  });
}

export async function updatePath(
  pathId: string,
  data: {
    key: string;
    title: string;
    description: string;
    isPublished: boolean;
    image?: File | null;
  },
): Promise<void> {
  const formData = createPathFormData(data);

  await request(`/path/update/${encodeURIComponent(pathId)}`, {
    method: "PATCH",
    body: formData,
  });
}

export async function deletePath(pathId: string): Promise<void> {
  await request(`/path/delete/${encodeURIComponent(pathId)}`, {
    method: "DELETE",
  });
}
