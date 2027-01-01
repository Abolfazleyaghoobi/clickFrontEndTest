export type VideoItem = {
  id: string;
  serverId?: string;
  title: string;
  url: string;
};

export type TextItem = {
  id: string;
  serverId?: string;
  text: string;
};

export type StepImage = {
  id: string;
  serverId?: string;
  url: string;
  file?: File;
};

export type Step = {
  id: string;
  serverId?: string;
  title: string;
  description: string;
  videos: VideoItem[];
  researches: TextItem[];
  conferences: TextItem[];
  project: string;
  notes: string;
  isPublished: boolean;
  isFree?: boolean;
  images: StepImage[];
};

export type CourseImage = {
  id: string;
  serverId?: string;
  url: string;
  file?: File;
};

export type Course = {
  id: string;
  title: string;
  description: string;
  image: string;
  images: string[];
  pathIds: string[];
  stepsCount: number;
  isPublished: boolean;
  createdAt: string;
  steps: Step[];
};

export type Filter = "all" | "published" | "draft";

export type TabKey = "videos" | "research" | "conference" | "project" | "notes";
