
import { cookies } from "next/headers";

import type {
  Course,
  CourseItem,
  CourseStep,
  CourseStepImage,
  CourseVideo,
} from "../_types/course.types";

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

function normalizeImageUrl(imagePath?: string | null): string {
  if (!imagePath?.trim()) return "";

  try {
    const url = new URL(imagePath.trim(), `${getBackendOrigin()}/`);

    url.pathname = url.pathname.replace(/^\/uploads?\//, "/upload/");

    return url.toString();
  } catch {
    return "";
  }
}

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

type ApiLink = {
  id?: number | string;
  link_title: string;
  url: string;
};

type ApiItem = {
  id: number | string;
  title: string;
};

type ApiStep = {
  id: number | string;
  step_title: string;
  step_description?: string;
  project_description?: string;
  rules_description?: string;
  is_published?: "yes" | "no";
  is_purchased?: boolean;
  is_free?: string | boolean | number | null;
  step_status?: string;
  deleted_at?: string | null;
  links?: ApiLink[];
  Research?: ApiItem[];
  Conference?: ApiItem[];
  image?: { id: number | string; url: string }[];
};

type ApiCourseWithSteps = ApiCourse & {
  steps?: ApiStep[];
};

type ApiResponse<T> = {
  message?: T;
  messagge?: T;
};

function getResponseData<T>(json: ApiResponse<T>): T | undefined {
  return json.message ?? json.messagge;
}

function mapCourseBase(
  item: ApiCourse,
): Omit<Course, "steps" | "stepsCount"> {
  const imagePath = item.image_ulr || item.image_url || null;

  const imageUrl = normalizeImageUrl(imagePath);

  return {
    id: String(item.id),
    title: item.title,
    description: item.description,
    images: imageUrl ? [imageUrl] : [],
    isPublished: item.is_published === "yes",
    createdAt: item.created_at,
  };
}

function mapStep(item: ApiStep): CourseStep {
  const videos: CourseVideo[] = (item.links ?? []).map((link, index) => ({
    id: String(link.id ?? `link-${index}`),
    title: link.link_title,
    url: link.url,
  }));

  const researches: CourseItem[] = (item.Research ?? []).map((research) => ({
    id: String(research.id),
    title: research.title,
  }));

  const conferences: CourseItem[] = (
    item.Conference ?? []
  ).map((conference) => ({
    id: String(conference.id),
    title: conference.title,
  }));

  const projects: CourseItem[] = item.project_description
    ? [
        {
          id: `${item.id}-project`,
          title: item.project_description,
        },
      ]
    : [];

  const notes: string[] = item.rules_description
    ? item.rules_description
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  const images: CourseStepImage[] = (item.image ?? [])
    .map((image) => ({
      id: String(image.id),
      url: normalizeImageUrl(image.url),
    }))
    .filter((image) => Boolean(image.url));

  return {
    id: String(item.id),
    title: item.step_title,
    description: item.step_description,
    videos,
    researches,
    conferences,
    projects,
    notes,
    images,
    isPublished: item.is_published === "yes",
    isPurchased: item.is_purchased ?? false,
    isFree:
      item.is_free === "yes" ||
      item.is_free === true ||
      item.is_free === 1 ||
      item.is_free === "1" ||
      item.is_free === "true",
    stepStatus: item.step_status ?? "locked",
  };
}

async function fetchCourseStepsCount(courseId: string): Promise<number> {
  try {
    const response = await fetch(
      `${getApiUrl()}/global/getcourse_user_i/${encodeURIComponent(courseId)}`,
      {
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      },
    );

    if (!response.ok) return 0;

    const json = (await response.json()) as ApiResponse<
      ApiCourseWithSteps | ApiCourseWithSteps[]
    >;

    const result = getResponseData(json);

    const course = Array.isArray(result) ? result[0] : result;

    if (!course || course.deleted_at !== null) {
      return 0;
    }

    return (course.steps ?? []).filter(
      (step) => step.deleted_at == null,
    ).length;
  } catch {
    return 0;
  }
}

async function fetchCoursesList(): Promise<Course[]> {
  const response = await fetch(`${getApiUrl()}/global/getcourse_user`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`خطا در دریافت دوره‌ها: ${response.status}`);
  }

  const json = (await response.json()) as ApiResponse<ApiCourse[]>;

  const result = getResponseData(json);

  if (!Array.isArray(result)) {
    return [];
  }

  const publishedCourses = result.filter(
    (item) => item.deleted_at === null && item.is_published === "yes",
  );

  return Promise.all(
    publishedCourses.map(async (item) => ({
      ...mapCourseBase(item),
      steps: [],
      stepsCount: await fetchCourseStepsCount(String(item.id)),
    })),
  );
}

export async function getCourses(): Promise<Course[]> {
  return fetchCoursesList();
}

export async function getCourseById(id: string): Promise<Course | null> {
  const cookieStore = await cookies();

  const cookieHeader = cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ");

  const response = await fetch(
    `${getApiUrl()}/global/getcourse_user_i/${encodeURIComponent(id)}`,
    {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      },
    },
  );

  if (!response.ok) {
    return null;
  }

  const json = (await response.json()) as ApiResponse<
    ApiCourseWithSteps | ApiCourseWithSteps[]
  >;

  const result = getResponseData(json);

  if (!result) return null;

  const item = Array.isArray(result) ? result[0] : result;

  if (!item || item.is_published !== "yes" || item.deleted_at !== null) {
    return null;
  }

  const base = mapCourseBase(item);

  const visibleSteps = (item.steps ?? []).filter(
    (step) => step.deleted_at == null,
  );

  const steps = visibleSteps.map(mapStep);

  return {
    ...base,
    steps,
    stepsCount: steps.length,
  };
}
