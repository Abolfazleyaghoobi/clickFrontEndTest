import PathCard from "./PathCard";
import type { Path } from "../_types/path.types";

type Props = {
  paths: Path[];
  courseCounts: Record<string, number>;
};

export default function PathGrid({ paths, courseCounts }: Props) {
  return (
    <div className="grid gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
      {paths.map((path) => (
        <PathCard
          key={path.id}
          path={path}
          courseCount={courseCounts[path.id] ?? 0}
        />
      ))}
    </div>
  );
}
