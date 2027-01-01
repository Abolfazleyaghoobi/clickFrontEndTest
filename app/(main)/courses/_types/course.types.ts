export type CourseItem = {
  id: string;
  title: string;
};

export type CourseVideo = CourseItem & {
  url: string;
};

export type CourseStepImage = {
  id: string;
  url: string;
};

export type CourseStep = {
  id: string;
  title: string;
  description?: string;
  videos: CourseVideo[];
  researches: CourseItem[];
  conferences: CourseItem[];
  projects: CourseItem[];
  notes: string[];
  images: CourseStepImage[];
  isPublished: boolean;
  isPurchased: boolean;
  isFree: boolean;
  stepStatus: string;
};

export type Course = {
  id: string;
  title: string;
  description: string;
  images: string[];
  isPublished: boolean;
  createdAt: string;
  steps: CourseStep[];
  stepsCount: number;
};

export type CourseMeta = {
  steps: number;
  videos: number;
  researches: number;
  conferences: number;
  projects: number;
};

export type CourseSort = "newest" | "oldest" | "steps";
