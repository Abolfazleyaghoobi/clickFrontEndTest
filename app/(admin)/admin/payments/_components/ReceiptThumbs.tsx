import type { TransactionImage } from "../_types/payment.types";
import { resolveReceiptUrl } from "../_utils/payments";

export default function ReceiptThumbs({
  images,
  onPreview,
  size = "size-16",
}: {
  images: TransactionImage[];
  onPreview: (url: string) => void;
  size?: string;
}) {
  const urls = images
    .map((img) => ({ id: img.id, url: resolveReceiptUrl(img.image_url) }))
    .filter((img) => img.url);

  if (urls.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {urls.map(({ id, url }) => (
        <button
          key={id}
          type="button"
          onClick={() => onPreview(url)}
          aria-label="مشاهده تصویر رسید"
          className={`${size} shrink-0 touch-manipulation overflow-hidden rounded-xl border border-border transition hover:border-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt="رسید"
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        </button>
      ))}
    </div>
  );
}
