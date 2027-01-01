import type { CSSProperties } from "react";
import type { Certificate } from "../../_types/profile";

type CertificateCardProps = Certificate;

export default function CertificateCard({
  title,
  color,
}: CertificateCardProps) {
  return (
    <span
      style={{ "--cert-color": color } as CSSProperties}
      className="
        inline-flex shrink-0 items-center gap-1.5
        rounded-lg border border-border bg-white/[0.02]
        px-2.5 py-1.5
        text-xs font-medium text-foreground
        transition-colors duration-200
        hover:border-[var(--cert-color)]/40
        hover:bg-white/[0.04]
        sm:rounded-xl sm:px-3 sm:py-2 sm:text-sm
      "
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
      {title}
    </span>
  );
}
