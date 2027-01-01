import type { Course, CourseMeta, CourseSort } from "../_types/course.types";

export const toFa = (value: number) => value.toLocaleString("fa-IR");

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function getVideoSource(url: string) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");

    if (host === "aparat.com" || host.endsWith(".aparat.com")) {
      return "آپارات";
    }

    if (
      host === "youtube.com" ||
      host.endsWith(".youtube.com") ||
      host === "youtu.be"
    ) {
      return "یوتیوب";
    }
  } catch {
    return "لینک";
  }

  return "لینک";
}

export function getCourseMeta(course: Course): CourseMeta {
  return course.steps.reduce<CourseMeta>(
    (acc, step) => ({
      steps: acc.steps + 1,
      videos: acc.videos + step.videos.length,
      researches: acc.researches + step.researches.length,
      conferences: acc.conferences + step.conferences.length,
      projects: acc.projects + step.projects.length,
    }),
    { steps: 0, videos: 0, researches: 0, conferences: 0, projects: 0 },
  );
}

export function filterCourses(courses: Course[], search: string) {
  const query = search.trim().toLowerCase();

  if (!query) return courses;

  return courses.filter((course) =>
    [
      course.title,
      course.description,
      ...course.steps.map((step) => step.title),
    ].some((text) => text.toLowerCase().includes(query)),
  );
}

export function sortCourses(courses: Course[], sort: CourseSort) {
  const list = [...courses];

  switch (sort) {
    case "oldest":
      return list.sort(
        (a, b) => +new Date(a.createdAt) - +new Date(b.createdAt),
      );
    case "steps":
      return list.sort((a, b) => b.steps.length - a.steps.length);
    case "newest":
    default:
      return list.sort(
        (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
      );
  }
}

export function getVideoEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "aparat.com" || host.endsWith(".aparat.com")) {
      const match = parsed.pathname.match(/\/v\/([^/?#]+)/);

      return match
        ? `https://www.aparat.com/video/video/embed/videohash/${match[1]}/vt/frame`
        : null;
    }

    if (
      host === "youtube.com" ||
      host.endsWith(".youtube.com") ||
      host === "youtu.be"
    ) {
      let id: string | null = null;

      if (host === "youtu.be") {
        id = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
      } else {
        const parts = parsed.pathname.split("/").filter(Boolean);

        if (parsed.pathname === "/watch") {
          id = parsed.searchParams.get("v");
        } else if (["embed", "shorts", "live"].includes(parts[0])) {
          id = parts[1] ?? null;
        }
      }

      return id
        ? `https://www.youtube.com/embed/${encodeURIComponent(id)}`
        : null;
    }
  } catch {
    return null;
  }

  return null;
}
