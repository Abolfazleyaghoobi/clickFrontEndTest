"use client";

import { useState } from "react";
import { HiOutlineSparkles } from "react-icons/hi2";
import type { Project } from "../../_types/profile";
import ProjectAccordionItem from "./ProjectAccordionItem";

interface ProjectsSectionProps {
  projects: Project[];
}

export default function ProjectsSection({ projects }: ProjectsSectionProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <HiOutlineSparkles className="h-5 w-5 text-blue" />
        <h2 className="text-base font-semibold text-foreground">
          نمونه پروژه‌ها
        </h2>
      </div>

      <div className="flex flex-col gap-2.5">
        {projects.map((project) => (
          <ProjectAccordionItem
            key={project.id}
            {...project}
            isOpen={openId === project.id}
            onToggle={() =>
              setOpenId((current) =>
                current === project.id ? null : project.id,
              )
            }
          />
        ))}
      </div>
    </section>
  );
}
