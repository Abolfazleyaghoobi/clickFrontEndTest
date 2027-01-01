import { HiOutlineArrowUpLeft, HiOutlineChevronDown } from "react-icons/hi2";
import type { Project } from "../../_types/profile";

interface ProjectAccordionItemProps extends Project {
  isOpen: boolean;
  onToggle: () => void;
}

export default function ProjectAccordionItem({
  title,
  description,
  tags,
  href,
  isOpen,
  onToggle,
}: ProjectAccordionItemProps) {
  return (
    <div
      className={`
        overflow-hidden rounded-2xl border bg-white/[0.015]
        transition-colors duration-300
        ${isOpen ? "border-blue/30" : "border-border"}
      `}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="
          flex w-full items-center gap-3
          px-4 py-3.5 text-right
          outline-none transition-colors duration-200
          hover:bg-white/[0.02]
          focus-visible:bg-white/[0.03]
          sm:px-5 sm:py-4
        "
      >
        <span
          className={`
            flex h-7 w-7 shrink-0 items-center justify-center
            rounded-full border border-border text-muted
            transition-all duration-300
            ${isOpen ? "rotate-180 border-blue/40 text-blue" : ""}
          `}
        >
          <HiOutlineChevronDown className="h-4 w-4" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-foreground">
            {title}
          </span>
          <span className="mt-0.5 block text-xs text-muted">
            برای مشاهده توضیحات کلیک کنید
          </span>
        </span>
      </button>

      <div
        className="grid transition-[grid-template-rows] duration-350 ease-out"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div className="border-t border-border/70 px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
            <p className="text-xs leading-7 text-muted sm:text-sm">
              {description || "توضیحاتی برای این پروژه ثبت نشده است."}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="
                    rounded-full bg-border/60
                    px-2.5 py-1 text-[11px] text-foreground/70
                  "
                >
                  {tag}
                </span>
              ))}

              {href && (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  className="
                    mr-auto flex items-center gap-1
                    rounded-full border border-border
                    px-3 py-1.5 text-[11px] font-medium
                    text-foreground transition-colors duration-200
                    hover:border-blue hover:text-blue
                  "
                >
                  مشاهده پروژه
                  <HiOutlineArrowUpLeft className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
