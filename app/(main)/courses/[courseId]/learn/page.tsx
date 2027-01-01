import type { Metadata } from "next";
import { notFound } from "next/navigation";

import LearnClient from "../../_components/LearnClient";
import { getCourseById } from "../../_services/courses.service";

type Props = {
  params: Promise<{
    courseId: string;
  }>;
  searchParams: Promise<{
    step?: string | string[];
    video?: string | string[];
  }>;
};

const first = (value?: string | string[]) =>
  typeof value === "string" ? value : undefined;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { courseId } = await params;

  const course = await getCourseById(courseId);

  return {
    title: course
      ? `یادگیری ${course.title} | Click University`
      : "دوره پیدا نشد",
  };
}

export default async function LearnPage({ params, searchParams }: Props) {
  const { courseId } = await params;
  const query = await searchParams;

  const course = await getCourseById(courseId);

  if (!course) {
    notFound();
  }

  return (
    <LearnClient
      course={course}
      initialStepId={first(query.step)}
      initialVideoId={first(query.video)}
    />
  );
}
