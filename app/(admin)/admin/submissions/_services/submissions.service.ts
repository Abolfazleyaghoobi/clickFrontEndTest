import type {
  ProjectSubmission,
  ProjectStatus,
  ProjectReview,
  SubmissionAttachment,
  ReviewProjectPayload,
  ReviewProjectResponse,
} from "../_types/submission.types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3100/api"
).replace(/\/+$/, "");

const SERVER_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, "");

type ApiAttachment = {
  id: string | number;
  url: string;
  created_at?: string;
  createdAt?: string;
};

type ApiReview = {
  id: string | number;
  nameAdmin?: string | null;
  adminName?: string | null;
  admin?: {
    name?: string;
    username?: string;
  } | null;
  rating?: number | null;
  status?: ProjectStatus | null;
  adminMessage?: string | null;
  created_at?: string;
  createdAt?: string;
  updated_at?: string | null;
  updatedAt?: string | null;
  attachments?: ApiAttachment[];
};

type ApiProject = {
  id: string | number;
  url: string;
  created_at: string;
  rating?: number | null;
  status?: ProjectStatus | null;
  adminMessage?: string | null;
  reviews?: ApiReview[];
  attachments?: ApiAttachment[];
  user: {
    id: string | number;
    name: string;
    phone: string;
    role: string;
  };
};

type ApiReviewedProject = {
  id: string | number;
  url: string;
  created_at: string;
  updated_at?: string;
  attachments?: ApiAttachment[];
};

type ApiResponse<T> = {
  success?: boolean;
  message?: string;
  error?: string;
  data?: T;
};

function resolveFileUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;

  const path = url.startsWith("/") ? url : `/${url}`;

  return `${SERVER_BASE_URL}${path}`;
}

function getFileName(url: string): string {
  const cleanUrl = url.split("?")[0];

  return decodeURIComponent(cleanUrl.split("/").pop() || "project-file");
}

function normalizeStatus(status?: string | null): ProjectStatus {
  if (
    status === "under-review" ||
    status === "needs-revision" ||
    status === "approved" ||
    status === "pending"
  ) {
    return status;
  }

  return "pending";
}

function normalizeAttachment(attachment: ApiAttachment): SubmissionAttachment {
  return {
    id: String(attachment.id),
    url: resolveFileUrl(attachment.url),
    createdAt: attachment.created_at ?? attachment.createdAt ?? "",
  };
}

function getReviewDate(review: ApiReview): string {
  return review.created_at ?? review.createdAt ?? "";
}

function normalizeReview(review: ApiReview): ProjectReview {
  return {
    id: String(review.id),
    adminName:
      review.nameAdmin ||
      review.adminName ||
      review.admin?.name ||
      review.admin?.username ||
      "ادمین",
    rating: review.rating ?? null,
    status: normalizeStatus(review.status),
    adminMessage: review.adminMessage ?? null,
    createdAt: getReviewDate(review),
    updatedAt: review.updated_at ?? review.updatedAt ?? null,
    attachments: (review.attachments ?? []).map(normalizeAttachment),
  };
}

function normalizeProject(project: ApiProject): ProjectSubmission {
  const reviews = (project.reviews ?? []).map(normalizeReview).sort((a, b) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const latestReview = reviews[0];

  return {
    id: String(project.id),
    studentId: String(project.user.id),
    studentUsername: project.user.name || "نامشخص",
    studentPhone: project.user.phone || "",
    file: {
      name: getFileName(project.url),
      url: resolveFileUrl(project.url),
      originalUrl: project.url,
    },

    // The latest review determines the current project status.
    status: latestReview?.status ?? normalizeStatus(project.status),
    rating: latestReview?.rating ?? project.rating ?? null,
    createdAt: project.created_at,
    adminMessage: latestReview?.adminMessage ?? project.adminMessage ?? null,

    attachments: (project.attachments ?? []).map(normalizeAttachment),
    reviews,
  };
}

export async function getSubmissions(): Promise<ProjectSubmission[]> {
  const data = await request<ApiProject[]>("/study_desk/admin/projects", {
    method: "GET",
  });

  if (!Array.isArray(data)) {
    throw new Error("ساختار فهرست پروژه‌های دریافتی از سرور معتبر نیست.");
  }

  return data.map(normalizeProject);
}

export async function getSubmission(
  submissionId: string,
): Promise<ProjectSubmission | null> {
  const submissions = await getSubmissions();

  return (
    submissions.find((submission) => submission.id === submissionId) ?? null
  );
}

export async function reviewProject(
  projectId: string,
  payload: ReviewProjectPayload,
): Promise<ReviewProjectResponse> {
  if (!Number.isInteger(payload.rating) || payload.rating < 1 || payload.rating > 10) {
    throw new Error("امتیاز باید بین ۱ تا ۱۰ باشد.");
  }

  const reviewStatus: ProjectStatus =
    payload.rating === 10 ? "approved" : "needs-revision";

  if (reviewStatus === "needs-revision" && !payload.adminMessage.trim()) {
    throw new Error("برای رد پروژه، توضیحات اصلاح الزامی است.");
  }

  const formData = new FormData();

  formData.append("rating", String(payload.rating));
  formData.append("status", reviewStatus);
  formData.append("adminMessage", payload.adminMessage.trim());

  payload.images?.forEach((image) => {
    formData.append("images", image);
  });

  const result = await request<ApiReviewedProject>(
    `/study_desk/admin/projects/${encodeURIComponent(projectId)}/review`,
    {
      method: "POST",
      body: formData,
    },
  );

  const now = new Date().toISOString();

  return {
    id: String(result.id),
    url: resolveFileUrl(result.url),
    rating: payload.rating,
    status: reviewStatus,
    adminMessage: payload.adminMessage.trim(),
    attachments: (result.attachments ?? []).map((attachment) => ({
      id: String(attachment.id),
      url: resolveFileUrl(attachment.url),
      created_at: attachment.created_at ?? attachment.createdAt ?? now,
    })),
    created_at: result.created_at || now,
    updated_at: result.updated_at || result.created_at || now,
  };
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`/api/backend${endpoint}`, {
      ...options,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...options.headers,
      },
      cache: "no-store",
    });
  } catch {
    throw new Error(
      "ارتباط با سرور برقرار نشد. وضعیت بک‌اند و اتصال شبکه را بررسی کنید.",
    );
  }

  const result = (await response
    .json()
    .catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || result?.success === false) {
    if (response.status === 401 || response.status === 403) {
      throw new Error("دسترسی ادمین تأیید نشد. دوباره وارد حساب شوید.");
    }

    throw new Error(
      result?.message ||
        result?.error ||
        `درخواست با خطای ${response.status} مواجه شد.`,
    );
  }

  if (!result || result.success !== true || result.data === undefined) {
    throw new Error(result?.message || "پاسخ معتبری از سرور دریافت نشد.");
  }

  return result.data;
}
