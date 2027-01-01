/**
 * تشخیص «عدم دسترسی» از متن خطا.
 * شامل پیام فارسی بک‌اند و خطاهای انگلیسی forbidden.
 */
const ACCESS_DENIED_PATTERN =
  /دسترسی شما|محدود شده|عملیات را ندارید|forbidden|access denied|permission denied/i;

export function isAccessDeniedMessage(
  message: string | null | undefined,
): boolean {
  return !!message && ACCESS_DENIED_PATTERN.test(message);
}
