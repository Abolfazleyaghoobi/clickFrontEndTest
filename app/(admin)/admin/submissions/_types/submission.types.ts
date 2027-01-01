export type ProjectStatus =
  | "pending"
  | "under-review"
  | "needs-revision"
  | "approved";

export type SubmissionFilter = "all" | ProjectStatus;

export type SubmissionFile = {
  name: string;
  url: string;
  originalUrl: string;
};

export type SubmissionAttachment = {
  id: string;
  url: string;
  createdAt: string;
};

export type ProjectReview = {
  id: string;
  adminName: string;
  rating: number | null;
  status: ProjectStatus;
  adminMessage: string | null;
  createdAt: string;
  updatedAt: string | null;
  attachments: SubmissionAttachment[];
};

export type ProjectSubmission = {
  id: string;
  studentId: string;
  studentUsername: string;
  studentPhone: string;
  file: SubmissionFile;
  status: ProjectStatus;
  rating: number | null;
  createdAt: string;
  adminMessage: string | null;
  attachments: SubmissionAttachment[];
  reviews: ProjectReview[];
};

export type ReviewProjectPayload = {
  rating: number;
  status: Exclude<ProjectStatus, "pending" | "under-review">;
  adminMessage: string;
  images?: File[];
};

export type ReviewProjectResponse = {
  id: string;
  url: string;
  rating: number;
  status: ProjectStatus;
  adminMessage: string | null;
  attachments: {
    id: string;
    url: string;
    created_at: string;
  }[];
  created_at: string;
  updated_at: string;
};
