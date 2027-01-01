import type { Step, TabKey } from "../_types/course.types";

export const tabCount = (step: Step, key: TabKey) => {
  switch (key) {
    case "videos":
      return step.videos.length;

    case "research":
      return step.researches.length;

    case "conference":
      return step.conferences.length;

    case "project":
      return step.project.trim() ? 1 : 0;

    case "notes":
      return step.notes.trim() ? 1 : 0;
  }
};
