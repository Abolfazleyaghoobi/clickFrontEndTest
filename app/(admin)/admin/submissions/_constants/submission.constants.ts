import type { SubmissionFilter } from "../_types/submission.types";

export const SUBMISSION_FILTERS: {
  value: SubmissionFilter;
  label: string;
}[] = [
  { value: "all", label: "همه" },
  { value: "pending", label: "در انتظار بررسی" },
  { value: "under-review", label: "در حال بررسی" },
  { value: "needs-revision", label: "نیازمند اصلاح" },
  { value: "approved", label: "تأیید شده" },
];
