"use client";

import { FiCheck, FiClock, FiX } from "react-icons/fi";

type MentorReview = {
  id: string;
  mentorId: string;
  mentorUsername: string;
  status: "pending" | "approved" | "rejected";
  reviewedAt: string | null;
};

type MentorReviewsProps = {
  reviews: MentorReview[];
};

export default function MentorReviews({ reviews }: MentorReviewsProps) {
  const getStatus = (status: MentorReview["status"]) => {
    switch (status) {
      case "approved":
        return {
          label: "تأیید شده",
          icon: <FiCheck size={14} />,
          className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
        };

      case "rejected":
        return {
          label: "رد شده",
          icon: <FiX size={14} />,
          className: "border-red-500/20 bg-red-500/10 text-red-400",
        };

      default:
        return {
          label: "در انتظار بررسی",
          icon: <FiClock size={14} />,
          className: "border-amber-500/20 bg-amber-500/10 text-amber-400",
        };
    }
  };

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#0d0d0d] p-5">
      <div className="mb-5">
        <h2 className="text-sm font-semibold text-white">بررسی Mentorها</h2>

        <p className="mt-1 text-xs text-zinc-500">
          وضعیت بررسی هر Mentor را مشاهده کنید.
        </p>
      </div>

      <div className="space-y-2">
        {reviews.map((review) => {
          const status = getStatus(review.status);

          return (
            <div
              key={review.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.05] bg-[#080808] px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] text-xs font-semibold text-zinc-400">
                  {review.mentorUsername.charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="text-sm font-medium text-white">
                    {review.mentorUsername}
                  </p>

                  {review.reviewedAt && (
                    <p className="mt-0.5 text-[11px] text-zinc-600">
                      {new Date(review.reviewedAt).toLocaleDateString("fa-IR")}
                    </p>
                  )}
                </div>
              </div>

              <span
                className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium ${status.className}`}
              >
                {status.icon}
                {status.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
