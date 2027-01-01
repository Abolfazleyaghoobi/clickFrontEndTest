import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";

import StepDetails from "../../_components/StepDetails";
import StepWorkspace from "../../_components/StepWorkspace";
import EdgePull from "../../_components/EdgePull";
import { getCourseById } from "../../_services/courses.service";
import { toFa } from "../../_utils/course.utils";

type Props = {
  params: Promise<{
    courseId: string;
    stepId: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { courseId, stepId } = await params;
  const course = await getCourseById(courseId);

  const step = course?.steps.find((item) => item.id === stepId);

  return {
    title: step
      ? `${step.title} | ${course?.title} | Click University`
      : "قدم پیدا نشد",
  };
}

function GhostStep({
  title,
  position,
}: {
  title: string;
  position: "previous" | "next";
}) {
  const Icon = position === "previous" ? ChevronUp : ChevronDown;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none flex w-full select-none items-center justify-between gap-3 rounded-xl border border-white/10 px-4 py-3 text-right opacity-40"
    >
      <h2 className="line-clamp-1 min-w-0 flex-1 text-sm font-bold text-muted">
        {title}
      </h2>

      <Icon className="size-4 shrink-0 text-muted" />
    </div>
  );
}

export default async function CourseStepPage({ params }: Props) {
  const { courseId, stepId } = await params;

  const course = await getCourseById(courseId);

  if (!course) {
    notFound();
  }

  const stepIndex = course.steps.findIndex((item) => item.id === stepId);

  if (stepIndex === -1) {
    notFound();
  }

  const step = course.steps[stepIndex];

  // Only activated steps can be opened directly.
  if (step.stepStatus !== "active") {
    notFound();
  }

  const prevRaw = course.steps[stepIndex - 1];
  const nextRaw = course.steps[stepIndex + 1];

  const previous = prevRaw ? { id: prevRaw.id, title: prevRaw.title } : null;

  const next = nextRaw ? { id: nextRaw.id, title: nextRaw.title } : null;

  return (
    <EdgePull>
      <main
        dir="rtl"
        className="mx-auto w-full max-w-5xl px-3 py-6 text-right sm:px-6 sm:py-10"
      >
        <div className="mb-4 flex items-center justify-between gap-3 ps-5 pe-5">
          <header className="min-w-0 text-right">
            <p className="mb-1 text-xs font-semibold text-sky">
              {course.title}
            </p>

            <h1 className="text-base font-black leading-7 sm:text-xl">
              {step.title}{" "}
              <span className="text-xs font-semibold text-muted sm:text-sm">
                (قدم {toFa(stepIndex + 1)} از {toFa(course.steps.length)})
              </span>
            </h1>
          </header>

          <Link
            href={`/courses/${courseId}`}
            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-white/10 px-4 text-sm font-bold transition hover:bg-white/[0.06]"
          >
            بازگشت به دوره
            <ArrowLeft className="size-4" />
          </Link>
        </div>

        {previous && (
          <div className="mb-4">
            <GhostStep title={previous.title} position="previous" />
          </div>
        )}

        <div className="w-full">
          <StepDetails step={step} />
        </div>

        <StepWorkspace courseId={courseId} stepId={stepId} />

        {next && (
          <div className="mt-6">
            <GhostStep title={next.title} position="next" />
          </div>
        )}
      </main>
    </EdgePull>
  );
}
