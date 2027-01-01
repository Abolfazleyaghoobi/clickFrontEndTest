import SubmissionCard from "./SubmissionCard";

import type { ProjectSubmission } from "../_types/submission.types";

type Props = {
  submissions: ProjectSubmission[];
};

export default function SubmissionsList({ submissions }: Props) {
  if (!submissions.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.015] py-16 text-center">
        <p className="text-sm text-white/35">پروژه‌ای پیدا نشد</p>

        <p className="mt-2 text-[11px] text-white/20">
          با تغییر جستجو یا فیلتر دوباره تلاش کنید.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {submissions.map((submission) => (
        <SubmissionCard key={submission.id} submission={submission} />
      ))}
    </div>
  );
}
