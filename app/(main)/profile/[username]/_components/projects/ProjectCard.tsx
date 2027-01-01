import Image from "next/image";
import { HiOutlineArrowUpLeft } from "react-icons/hi2";
import type { Project } from "../../_types/profile";

export default function ProjectCard({
  title,
  description,
  imageUrl,
  tags,
  href,
}: Project) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-background transition-shadow duration-300 hover:shadow-lg hover:shadow-navy/5">
      <div className="relative h-36 w-full overflow-hidden">
        <Image
          src={imageUrl}
          alt={title}
          fill
          sizes="(max-width: 640px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {href && (
            <a
              href={href}
              className="shrink-0 rounded-full border border-border p-1.5 text-muted transition-colors duration-300 hover:border-blue hover:text-blue"
              aria-label={`مشاهده پروژه ${title}`}
            >
              <HiOutlineArrowUpLeft className="h-4 w-4" />
            </a>
          )}
        </div>

        <p className="mt-1.5 text-xs leading-6 text-muted">{description}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-border/60 px-2 py-0.5 text-[11px] text-foreground/70"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
