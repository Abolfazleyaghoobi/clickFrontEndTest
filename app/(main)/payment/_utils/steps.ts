import { MAX_RECEIPT_SIZE_MB, MAX_STEPS, MIN_STEPS } from "../_constants/steps";

const FA = "۰۱۲۳۴۵۶۷۸۹";
const AR = "٠١٢٣٤٥٦٧٨٩";

/** ارقام فارسی/عربی را لاتین می‌کند و غیرعدد را حذف می‌کند */
export function sanitizeCount(raw: string) {
  return raw
    .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)))
    .replace(/\D/g, "")
    .slice(0, 3);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("fa-IR").format(value).replaceAll("٬", "،");
}

export const formatCard = (card: string) =>
  card.replace(/(\d{4})(?=\d)/g, "$1 ");

export function getCountError(count: number | null) {
  if (count === null) return "تعداد استپ را وارد کنید.";
  if (count < MIN_STEPS)
    return `حداقل تعداد ${formatNumber(MIN_STEPS)} استپ است.`;
  if (count > MAX_STEPS)
    return `حداکثر تعداد ${formatNumber(MAX_STEPS)} استپ است.`;
  return null;
}

export function getReceiptError(file: File) {
  if (!file.type.startsWith("image/")) return "فقط فایل تصویری قابل قبول است.";
  if (file.size > MAX_RECEIPT_SIZE_MB * 1024 * 1024) {
    return `حجم عکس نباید بیشتر از ${formatNumber(MAX_RECEIPT_SIZE_MB)} مگابایت باشد.`;
  }
  return null;
}
