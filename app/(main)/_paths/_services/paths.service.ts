import type { Path, PathCourse } from "../_types/path.types";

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

type ApiPathCourse = {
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

function mapPath(item: ApiPath): Path {
  const imagePath = item.image_ulr ?? item.image_url ?? null;
  return {
    id: String(item.id),
    key: item.key,
    title: item.title,
    description: item.description,
    image: imagePath ? new URL(imagePath, getBackendOrigin()).toString() : null,
    isPublished: item.is_published === "yes",
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}

function mapCourse(item: ApiCourse) {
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

export async function getPaths(): Promise<Path[]> {
  const response = await fetch(`${getApiUrl()}/global/getpath_user`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`خطا در دریافت مسیرها: ${response.status}`);
  }

  const json = (await response.json()) as {
    success?: boolean;
    message?: ApiPath[];
  };

  const list = json.message ?? [];
  if (!Array.isArray(list)) return [];

  return list
    .filter((item) => item.deleted_at === null && item.is_published === "yes")
    .map(mapPath);
}

export async function getPathById(pathId: string): Promise<Path | null> {
  const paths = await getPaths();
  return paths.find((p) => p.id === pathId) ?? null;
}

export async function getPathCourses(pathId: string): Promise<PathCourse[]> {
  const response = await fetch(`${getApiUrl()}/global/get_course_path_user`, {
    method: "POST",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ pathId: Number(pathId) }),
  });

  if (!response.ok) return [];

  const json = (await response.json()) as
    | ApiPathCourse[]
    | { success?: boolean; message?: ApiPathCourse[] | string };

  // حالت ۱: آرایه مستقیم (وقتی دوره هست)
  // حالت ۲: { message: [...] } (wrapper)
  // حالت ۳: { message: "Not data" } (وقتی دوره نیست)
  let list: ApiPathCourse[] = [];
  if (Array.isArray(json)) {
    list = json;
  } else if (json && Array.isArray(json.message)) {
    list = json.message;
  } else {
    return [];
  }

  return list
    .filter((item) => item.course && item.course.deleted_at === null)
    .map((item) => ({
      id: String(item.id),
      numberSort: item.numberSort,
      course: mapCourse(item.course),
    }))
    .sort((a, b) => a.numberSort - b.numberSort);
}
