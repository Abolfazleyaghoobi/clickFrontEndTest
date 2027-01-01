import type { Metadata } from "next";
import { notFound } from "next/navigation";

import CourseDetailHero from "../_components/CourseDetailHero";
import CourseSidebar from "../_components/CourseSidebar";
import CourseSteps from "../_components/CourseSteps";
import { getCourseById } from "../_services/courses.service";

type Props = {
  params: Promise<{
    courseId: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { courseId } = await params;
  const course = await getCourseById(courseId);

  if (!course) {
    return {
      title: "دوره پیدا نشد",
    };
  }

  return {
    title: `${course.title} | Click University`,
    description: course.description,
  };
}

export default async function CoursePage({ params }: Props) {
  const { courseId } = await params;
  const course = await getCourseById(courseId);

  if (!course) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-10">
        {/* Course content */}
        <div className="flex min-w-0 flex-col gap-6">
          <CourseDetailHero course={course} />

          <CourseSteps courseId={courseId} steps={course.steps} />
        </div>

        {/* Course sidebar */}
        <div className="min-w-0 self-start">
          <CourseSidebar course={course} />
        </div>
      </div>
    </div>
  );
}
