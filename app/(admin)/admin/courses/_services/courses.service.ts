import type { Course, Step } from "../_types/course.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const MAX_STEP_IMAGES = 10;

/* ------------------------- API Types ------------------------- */

type ApiResponse<T> = {
  success?: boolean;
  message: T;
  body?: unknown;
};

type ApiCourse = {
  id: number | string;
  title: string;
  description: string;
  image_ulr?: string | null;
  is_published: "yes" | "no";
  created_at: string;
  deleted_at: string | null;
};

type ApiLink = {
  id: number | string;
  link_title: string;
  url: string;
};

type ApiResearch = {
  id: number | string;
  title: string;
};

type ApiConference = {
  id: number | string;
  title: string;
};

type ApiImage = {
  id: number | string;
  url: string;
};

type ApiStep = {
  id: number | string;
  step_title: string;
  step_description: string;
  project_description?: string | null;
  rules_description?: string | null;
  is_published: "yes" | "no";
  is_free?: string | boolean | number | null;
  links?: ApiLink[];
  Research?: ApiResearch[];
  Conference?: ApiConference[];
  image?: ApiImage[];
};

type ApiCourseFull = ApiCourse & {
  steps?: ApiStep[];
};

/* ------------------------- Helpers ------------------------- */

function getApiUrl(): string {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL تنظیم نشده است.");
  }

  return API_URL.replace(/\/$/, "");
}

function getBackendOrigin(): string {
  return new URL(getApiUrl()).origin;
}

function absoluteUrl(path?: string | null): string {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return new URL(path, getBackendOrigin()).toString();
}

function getErrorMessage(result: unknown, fallback: string): string {
  if (typeof result !== "object" || result === null) {
    return fallback;
  }

  const data = result as {
    message?: unknown;
    body?: {
      errors?: Array<{
        field?: string;
        message?: string;
      }>;
    };
  };

  const errors = data.body?.errors;

  if (Array.isArray(errors) && errors.length > 0) {
    return errors
      .map((error) => {
        const field = error.field || "unknown";
        const message = error.message || "Invalid value";

        return `${field}: ${message}`;
      })
      .join("\n");
  }

  if (typeof data.message === "string" && data.message.trim()) {
    return data.message;
  }

  return fallback;
}

/* ------------------------- Request ------------------------- */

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
    result = {
      message: responseText,
    };
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(result, `خطای سرور: ${response.status}`));
  }

  if (
    typeof result === "object" &&
    result !== null &&
    "success" in result &&
    (result as { success: boolean }).success === false
  ) {
    throw new Error(getErrorMessage(result, "عملیات ناموفق بود."));
  }

  return result as T;
}

/* ------------------------- Validation ------------------------- */

function validateStepsImages(steps: Step[]): void {
  for (const [index, step] of steps.entries()) {
    if (step.images.length > MAX_STEP_IMAGES) {
      throw new Error(
        `قدم ${index + 1} حداکثر می‌تواند ${MAX_STEP_IMAGES} تصویر داشته باشد.`,
      );
    }
  }
}

/* ------------------------- Image Upload ------------------------- */

function appendStepImages(formData: FormData, steps: Step[]): void {
  validateStepsImages(steps);

  steps.forEach((step, stepIndex) => {
    step.images.forEach((image) => {
      if (!image.file) return;

      formData.append(`step_${stepIndex}_images`, image.file);
    });
  });
}

/* ------------------------- Mappers ------------------------- */

function mapStep(item: ApiStep): Step {
  return {
    id: String(item.id),
    serverId: String(item.id),

    title: item.step_title ?? "",
    description: item.step_description ?? "",

    project: item.project_description ?? "",
    notes: item.rules_description ?? "",

    isPublished: item.is_published === "yes",
    isFree: item.is_free === "yes" || item.is_free === true || item.is_free === 1 || item.is_free === "1" || item.is_free === "true",

    videos: (item.links ?? []).map((link) => ({
      id: String(link.id),
      serverId: String(link.id),
      title: link.link_title ?? "",
      url: link.url ?? "",
    })),

    researches: (item.Research ?? []).map((research) => ({
      id: String(research.id),
      serverId: String(research.id),
      text: research.title ?? "",
    })),

    conferences: (item.Conference ?? []).map((conference) => ({
      id: String(conference.id),
      serverId: String(conference.id),
      text: conference.title ?? "",
    })),

    images: (item.image ?? []).map((image) => ({
      id: String(image.id),
      serverId: String(image.id),
      url: absoluteUrl(image.url),
    })),
  };
}

function mapCourse(item: ApiCourseFull): Course {
  const steps = (item.steps ?? []).map(mapStep);

  const image = absoluteUrl(item.image_ulr);

  return {
    id: String(item.id),

    title: item.title ?? "",
    description: item.description ?? "",

    image,
    images: image ? [image] : [],

    pathIds: [],

    stepsCount: steps.length,

    isPublished: item.is_published === "yes",

    createdAt: item.created_at ?? "",

    steps,
  };
}

/* ------------------------- Public API ------------------------- */

export async function getCourses(): Promise<Course[]> {
  const result = await request<ApiResponse<ApiCourse[]>>(
    "/course/getAll_course",
  );

  const list = Array.isArray(result.message) ? result.message : [];

  const activeCourses = list.filter((course) => course.deleted_at === null);

  const courses: Course[] = [];

  const concurrency = 3;

  for (let i = 0; i < activeCourses.length; i += concurrency) {
    const batch = activeCourses.slice(i, i + concurrency);

    const batchResults = await Promise.all(
      batch.map(async (course): Promise<Course> => {
        try {
          const fullCourse = await getCourse(String(course.id));

          return fullCourse ?? mapCourse(course);
        } catch (error) {
          console.error(`Failed to load course ${course.id}:`, error);

          return mapCourse(course);
        }
      }),
    );

    courses.push(...batchResults);
  }

  return courses;
}

export async function getCourse(courseId: string): Promise<Course | null> {
  const result = await request<ApiResponse<ApiCourseFull>>(
    `/course/${encodeURIComponent(courseId)}`,
  );

  if (!result.message) return null;

  return mapCourse(result.message);
}

/* ------------------------- Step Payload ------------------------- */

function stepToPayload(step: Step, includeFree = false) {
  return {
    ...(step.serverId ? { id: Number(step.serverId) } : {}),

    step_title: step.title.trim(),
    step_description: step.description.trim(),

    project_description: step.project.trim() || null,
    rules_description: step.notes.trim() || null,

    is_published: step.isPublished ? "yes" : "no",
    ...(includeFree
      ? { is_free: step.isFree ? "yes" : "no" }
      : {}),

    links: step.videos
      .filter((video) => video.title.trim() && video.url.trim())
      .map((video) => ({
        ...(video.serverId ? { id: Number(video.serverId) } : {}),

        link_title: video.title.trim(),
        url: video.url.trim(),
      })),

    Research: step.researches
      .filter((research) => research.text.trim())
      .map((research) => ({
        ...(research.serverId ? { id: Number(research.serverId) } : {}),

        title: research.text.trim(),
      })),

    Conference: step.conferences
      .filter((conference) => conference.text.trim())
      .map((conference) => ({
        ...(conference.serverId ? { id: Number(conference.serverId) } : {}),

        title: conference.text.trim(),
      })),
  };
}

/* ------------------------- Create Course ------------------------- */

export type CreateCourseInput = {
  title: string;
  description: string;
  isPublished: boolean;
  coverImage: File;
  steps: Step[];
};

export async function createCourse(data: CreateCourseInput): Promise<void> {
  if (!data.title.trim()) {
    throw new Error("عنوان دوره الزامی است.");
  }

  if (!data.coverImage) {
    throw new Error("تصویر کاور دوره را انتخاب کنید.");
  }

  validateStepsImages(data.steps);

  const formData = new FormData();

  formData.append("title", data.title.trim());
  formData.append("description", data.description.trim());

  formData.append("is_published", data.isPublished ? "yes" : "no");

  formData.append("steps", JSON.stringify(data.steps.map((step) => stepToPayload(step, true))));

  // Course cover image
  formData.append("image_url", data.coverImage);

  // Step images
  appendStepImages(formData, data.steps);

  await request<ApiResponse<unknown>>("/course/create_course", {
    method: "POST",
    body: formData,
  });
}

/* ------------------------- Step Image Synchronization ------------------------- */

async function syncStepImages(
  courseId: string,
  localSteps: Step[],
): Promise<void> {
  const hasNewImages = localSteps.some((step) =>
    step.images.some((image) => image.file instanceof File),
  );

  if (!hasNewImages) return;

  // Get the latest saved course.
  const savedCourse = await getCourse(courseId);

  if (!savedCourse) {
    throw new Error("دریافت اطلاعات دوره بعد از ذخیره ناموفق بود.");
  }

  const serverSteps = savedCourse.steps;

  const existingIds = new Set(
    localSteps
      .map((step) => step.serverId)
      .filter((id): id is string => typeof id === "string"),
  );

  const newServerSteps = serverSteps.filter(
    (step) =>
      typeof step.serverId === "string" && !existingIds.has(step.serverId),
  );

  const localToServerId = new Map<string, string>();

  let newStepIndex = 0;

  // Match local steps with their server IDs.
  for (const localStep of localSteps) {
    if (localStep.serverId) {
      const exists = serverSteps.some(
        (serverStep) => serverStep.serverId === localStep.serverId,
      );

      if (!exists) {
        throw new Error(`استپ «${localStep.title}» در سرور پیدا نشد.`);
      }

      localToServerId.set(localStep.id, localStep.serverId);

      continue;
    }

    const createdStep = newServerSteps[newStepIndex++];

    if (!createdStep?.serverId) {
      throw new Error(`شناسه استپ «${localStep.title}» دریافت نشد.`);
    }

    localToServerId.set(localStep.id, createdStep.serverId);
  }

  // Build the update request.
  const formData = new FormData();

  const orderedServerSteps = localSteps.map((step) => {
    const serverId = localToServerId.get(step.id);

    if (!serverId) {
      throw new Error(`شناسه سرور استپ «${step.title}» معتبر نیست.`);
    }

    return {
      localStep: step,
      serverId,
    };
  });

  formData.append(
    "steps",
    JSON.stringify(
      orderedServerSteps.map(({ serverId }) => ({
        id: Number(serverId),
      })),
    ),
  );

  let imageCount = 0;

  // Append images using the actual server step ID.
  orderedServerSteps.forEach(({ localStep, serverId }) => {
    localStep.images.forEach((image) => {
      if (!(image.file instanceof File)) return;

      formData.append(`step_${serverId}_images`, image.file);

      imageCount++;
    });
  });

  if (imageCount === 0) return;

  // Upload step images.
  await request<ApiResponse<unknown>>(
    `/course/update_course/${encodeURIComponent(courseId)}`,
    {
      method: "PATCH",
      body: formData,
    },
  );

  // Verify uploaded images.
  const updatedCourse = await getCourse(courseId);

  if (!updatedCourse) {
    throw new Error("بررسی تصاویر ذخیره‌شده ناموفق بود.");
  }

  for (const { localStep, serverId } of orderedServerSteps) {
    const expectedCount = localStep.images.length;

    const savedStep = updatedCourse.steps.find(
      (step) => step.serverId === serverId,
    );

    if (!savedStep || savedStep.images.length < expectedCount) {
      throw new Error(`تصاویر استپ «${localStep.title}» در سرور ذخیره نشدند.`);
    }
  }
}

/* ------------------------- Update Course ------------------------- */

export type UpdateCourseInput = {
  title?: string;
  description?: string;
  isPublished?: boolean;
  coverImage?: File;
  steps?: Step[];
};

export async function updateCourse(
  courseId: string,
  data: UpdateCourseInput,
): Promise<void> {
  if (!courseId || !Number.isFinite(Number(courseId))) {
    throw new Error("شناسه دوره معتبر نیست.");
  }

  if (data.steps !== undefined) {
    validateStepsImages(data.steps);
  }

  const formData = new FormData();

  if (data.title !== undefined) {
    formData.append("title", data.title.trim());
  }

  if (data.description !== undefined) {
    formData.append("description", data.description.trim());
  }

  if (data.isPublished !== undefined) {
    formData.append("is_published", data.isPublished ? "yes" : "no");
  }

  if (data.coverImage) {
    // Backend update endpoint uses this exact field name.
    formData.append("image_ulr", data.coverImage);
  }

  if (data.steps !== undefined) {
    // Save step data before uploading its images.
    formData.append("steps", JSON.stringify(data.steps.map((step) => stepToPayload(step, true))));
  }

  // First request: save course and step data.
  await request<ApiResponse<unknown>>(
    `/course/update_course/${encodeURIComponent(courseId)}`,
    {
      method: "PATCH",
      body: formData,
    },
  );

  // Second request: upload images using the real server step IDs.
  if (data.steps !== undefined) {
    await syncStepImages(courseId, data.steps);
  }
}

/* ------------------------- Delete APIs ------------------------- */

export async function deleteCourse(courseId: string): Promise<void> {
  await request<ApiResponse<unknown>>(
    `/course/delete_course/${encodeURIComponent(courseId)}`,
    {
      method: "DELETE",
    },
  );
}

export async function deleteStep(
  courseId: string,
  stepId: string,
): Promise<void> {
  await request<ApiResponse<unknown>>(
    `/course/${encodeURIComponent(courseId)}/steps/${encodeURIComponent(stepId)}`,
    {
      method: "DELETE",
    },
  );
}

export async function deleteLink(
  stepId: string,
  linkId: string,
): Promise<void> {
  await request<ApiResponse<unknown>>(
    `/course/steps/${encodeURIComponent(stepId)}/links/${encodeURIComponent(linkId)}`,
    {
      method: "DELETE",
    },
  );
}

export async function deleteResearch(
  stepId: string,
  researchId: string,
): Promise<void> {
  await request<ApiResponse<unknown>>(
    `/course/steps/${encodeURIComponent(stepId)}/research/${encodeURIComponent(researchId)}`,
    {
      method: "DELETE",
    },
  );
}

export async function deleteConference(
  stepId: string,
  conferenceId: string,
): Promise<void> {
  await request<ApiResponse<unknown>>(
    `/course/steps/${encodeURIComponent(stepId)}/conferences/${encodeURIComponent(conferenceId)}`,
    {
      method: "DELETE",
    },
  );
}

export async function deleteImage(
  stepId: string,
  imageId: string,
): Promise<void> {
  await request<ApiResponse<unknown>>(
    `/course/steps/${encodeURIComponent(stepId)}/images/${encodeURIComponent(imageId)}`,
    {
      method: "DELETE",
    },
  );
}
