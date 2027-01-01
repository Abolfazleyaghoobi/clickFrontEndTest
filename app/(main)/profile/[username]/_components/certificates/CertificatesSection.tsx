import type { Certificate } from "../../_types/profile";
import CertificateCard from "./CertificateCard";

interface CertificatesSectionProps {
  certificates: Certificate[];
}

export default function CertificatesSection({
  certificates,
}: CertificatesSectionProps) {
  if (certificates.length === 0) return null;

  return (
    <section
      aria-labelledby="certificates-heading"
      className="border-b border-border px-1 pb-5 sm:px-2"
    >
      <h2
        id="certificates-heading"
        className="mb-3 text-sm font-semibold text-foreground sm:text-base"
      >
        مدرک‌ها
      </h2>

      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        {certificates.map(({ key, ...certificate }) => (
          <CertificateCard key={key} {...certificate} />
        ))}
      </div>
    </section>
  );
}
