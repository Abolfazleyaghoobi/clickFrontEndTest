import Link from "next/link";
import { FaArrowLeft, FaDownload, FaFileArchive, FaUser } from "react-icons/fa";

import type {
  ProjectStatus,
  ProjectSubmission,
} from "../_types/submission.types";

type Props = {
  submission: ProjectSubmission;
};

type StatusConfig = {
  label: string;
  className: string;
  dot: string;
};

const statusConfig: Record<ProjectStatus, StatusConfig> = {
  pending: {
    label: "در انتظار بررسی",
    className: "bg-amber-400/10 text-amber-300",
    dot: "bg-amber-400",
  },
  "under-review": {
    label: "در حال بررسی",
    className: "bg-blue-400/10 text-blue-300",
    dot: "bg-blue-400",
  },
  "needs-revision": {
    label: "نیازمند اصلاح",
    className: "bg-red-400/10 text-red-300",
    dot: "bg-red-400",
  },
  approved: {
    label: "تأیید شده",
    className: "bg-emerald-400/10 text-emerald-300",
    dot: "bg-emerald-400",
  },
};

const unknownStatus: StatusConfig = {
  label: "وضعیت نامشخص",
  className: "bg-white/10 text-white/50",
  dot: "bg-white/40",
};

function getStatusConfig(status: string): StatusConfig {
  return statusConfig[status as ProjectStatus] ?? unknownStatus;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function SubmissionCard({ submission }: Props) {
  const status = getStatusConfig(submission.status);

  return (
    <article className="group relative overflow-hidden rounded-[22px] border border-blue-400/15 bg-[#0b1424] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/35 hover:bg-[#0e1b30]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent opacity-40 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-300 transition-colors duration-300 group-hover:bg-blue-500/15">
            <FaFileArchive size={16} />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-white">
              {submission.file.name}
            </h2>

            <p className="mt-1 text-[11px] text-blue-200/40">
              شناسه پروژه: {submission.id}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] ${status.className}`}
        >
          <span className={`size-1.5 rounded-full ${status.dot}`} />
          {status.label}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex items-center gap-2">
          <FaUser size={11} className="text-blue-300/40" />
          <span className="text-[11px] text-blue-100/70">
            {submission.studentUsername}
          </span>
        </div>

        {submission.studentPhone && (
          <>
            <span className="text-blue-300/20">•</span>
            <span className="text-[11px] text-blue-100/45" dir="ltr">
              {submission.studentPhone}
            </span>
          </>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-blue-300/10 pt-4">
        <div>
          <p className="text-[10px] text-blue-200/40">تاریخ ارسال</p>
          <p className="mt-1 text-xs text-blue-100/70">
            {formatDate(submission.createdAt)}
          </p>
        </div>

        <div className="text-left">
          <p className="text-[10px] text-blue-200/40">امتیاز</p>
          <p className="mt-1 text-xs text-blue-100/70">
            {submission.rating ?? "ثبت نشده"}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <a
          href={submission.file.url}
          target="_blank"
          rel="noopener noreferrer"
          download
          className="flex h-9 items-center gap-2 rounded-lg border border-blue-300/15 px-3 text-[10px] text-blue-100/60 transition hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-blue-200"
        >
          <FaDownload size={11} />
          دانلود پروژه
        </a>

        <Link
          href={`/admin/submissions/${submission.id}`}
          className="flex h-9 items-center gap-2 rounded-lg border border-blue-400/20 bg-blue-500/10 px-3 text-[10px] text-blue-200/80 transition hover:border-blue-400/40 hover:bg-blue-500/20 hover:text-white"
        >
          بررسی پروژه
          <FaArrowLeft size={10} />
        </Link>
      </div>
    </article>
  );
}
