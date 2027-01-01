export type Path = {
  id: string;
  key: string;
  title: string;
  description: string;
  image: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;

  icon?: string;
  accent?: string;
};

export type PathCourse = {
  id: string;
  numberSort: number;
  course: {
    id: string;
    title: string;
    description: string;
    image: string | null;
    isPublished: boolean;
    createdAt: string;
    updatedAt: string;
  };
};

export type PathStats = {
  courses: number;
  steps: number;
  projects: number;
};
