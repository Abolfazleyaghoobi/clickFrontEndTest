import { FaCheck, FaClock, FaCode, FaExclamationCircle } from "react-icons/fa";

import type { ProjectSubmission } from "../_types/submission.types";

type Props = {
  submissions: ProjectSubmission[];
};

export default function SubmissionsStats({ submissions }: Props) {
  const pending = submissions.filter(
    (item) => item.status === "pending",
  ).length;

  const approved = submissions.filter(
    (item) => item.status === "approved",
  ).length;

  const needsRevision = submissions.filter(
    (item) => item.status === "needs-revision",
  ).length;

  const stats = [
    {
      label: "کل پروژه‌ها",
      value: submissions.length,
      icon: FaCode,
    },
    {
      label: "در انتظار بررسی",
      value: pending,
      icon: FaClock,
    },
    {
      label: "تأیید شده",
      value: approved,
      icon: FaCheck,
    },
    {
      label: "نیازمند اصلاح",
      value: needsRevision,
      icon: FaExclamationCircle,
    },
  ];

  return (
    <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="group relative overflow-hidden rounded-2xl border border-blue-400/15 bg-[#0b1424] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/35 hover:bg-[#0e1b30]"
          >
            <div className="pointer-events-none absolute -right-8 -top-8 size-20 rounded-full bg-blue-500/[0.07] blur-2xl transition-colors duration-300 group-hover:bg-blue-500/[0.14]" />

            <div className="relative flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-blue-200/50">{stat.label}</p>

                <p className="mt-2 text-xl font-bold tracking-tight text-blue-50">
                  {stat.value}
                </p>
              </div>

              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300 transition-all duration-300 group-hover:border-blue-400/35 group-hover:bg-blue-500/15 group-hover:text-blue-200">
                <Icon size={15} />
              </div>
            </div>

            <div className="absolute inset-x-5 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-400/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </div>
        );
      })}
    </section>
  );
}
