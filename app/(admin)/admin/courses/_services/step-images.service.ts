const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface UploadStepImagesParams {
  courseId: string | number;
  stepIndex: number;
  files: File[];
}

async function parseResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || `خطا در ارتباط با سرور (${response.status})`,
    );
  }

  return data as T;
}

/**
 * Upload images for a specific step.
 * Existing courses.service methods remain untouched.
 */
export async function uploadStepImages({
  courseId,
  stepIndex,
  files,
}: UploadStepImagesParams): Promise<void> {
  if (!files.length) return;

  if (files.length > 10) {
    throw new Error("حداکثر ۱۰ تصویر برای هر قدم مجاز است.");
  }

  if (!API_URL) {
    throw new Error("آدرس API تنظیم نشده است.");
  }

  const formData = new FormData();

  files.forEach((file) => {
    formData.append(`step_${stepIndex}_images`, file);
  });

  const response = await fetch(`/api/backend/course/update_course/${courseId}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
    body: formData,
    cache: "no-store",
  });

  await parseResponse<unknown>(response);
}

/**
 * Delete an already uploaded step image.
 */
export async function deleteStepImage(
  stepId: string | number,
  imageId: string | number,
): Promise<void> {
  if (!API_URL) {
    throw new Error("آدرس API تنظیم نشده است.");
  }

  const response = await fetch(
    `/api/backend/course/steps/${stepId}/images/${imageId}`,
    {
      method: "DELETE",
      credentials: "include",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  await parseResponse<unknown>(response);
}
