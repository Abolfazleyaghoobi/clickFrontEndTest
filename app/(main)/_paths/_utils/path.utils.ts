import type { PathStats } from "../_types/path.types";

export function formatPathStats(stats: PathStats) {
  return {
    courses: `${stats.courses} دوره`,
    steps: `${stats.steps} مرحله`,
    projects: `${stats.projects} پروژه`,
  };
}
