"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  FiArrowRight,
  FiBell,
  FiGlobe,
  FiUsers,
  FiType,
  FiImage,
  FiUploadCloud,
  FiTrash2,
  FiPlus,
  FiLoader,
  FiAlertCircle,
  FiSave,
  FiX,
} from "react-icons/fi";

import {
  createNotification,
  getNotificationById,
  getNotificationImageUrl,
  updateNotification,
  uploadNotificationImage,
} from "../_services/notification.service";

import type {
  AdminNotificationDetails,
  CreateNotificationPayload,
  NotificationContentItem,
} from "../_services/notification.service";

import type { NotificationAudience } from "../_types/notification.types";

type Props = {
  id?: string;
};

type EditorState = {
  senderName: string;
  title: string;
  audienceType: NotificationAudience;
  audienceIds: string;
  content: NotificationContentItem[];
};

const createInitialState = (): EditorState => ({
  senderName: "Click University",
  title: "",
  audienceType: "all",
  audienceIds: "",
  content: [{ type: "text", value: "" }],
});

async function isRealWebp(file: File): Promise<boolean> {
  if (!file.name.toLowerCase().endsWith(".webp")) {
    return false;
  }

  if (file.type && file.type !== "image/webp") {
    return false;
  }

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());

  if (header.length !== 12) return false;

  const riff = String.fromCharCode(...header.slice(0, 4));
  const webp = String.fromCharCode(...header.slice(8, 12));

  return riff === "RIFF" && webp === "WEBP";
}

function parseAudienceIds(value: string) {
  return [
    ...new Set(
      value
        .split(/[,،\n\s]+/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

export default function NotificationEditorPageClient({ id }: Props) {
  const router = useRouter();

  const isEdit = Boolean(id);
  const notificationId = id ? Number(id) : null;

  const invalidNotificationId =
    isEdit &&
    (!notificationId ||
      !Number.isInteger(notificationId) ||
      notificationId <= 0);

  const [editor, setEditor] = useState<EditorState>(createInitialState);

  const [loading, setLoading] = useState(isEdit && !invalidNotificationId);

  const [saving, setSaving] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [error, setError] = useState("");

  const visibleError = invalidNotificationId
    ? "شناسه اطلاعیه معتبر نیست."
    : error;

  // Scroll to the top when the page mounts.
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);

  useEffect(() => {
    if (!isEdit || invalidNotificationId || !notificationId) return;

    let cancelled = false;

    getNotificationById(notificationId)
      .then((notification: AdminNotificationDetails) => {
        if (cancelled) return;

        setEditor({
          senderName: notification.sender_name,
          title: notification.title,
          audienceType: notification.audience_type,
          audienceIds: "",
          content: notification.content.map((item) => ({ ...item })),
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "دریافت اطلاعات اطلاعیه ناموفق بود.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isEdit, invalidNotificationId, notificationId]);

  function updateEditor<K extends keyof EditorState>(
    key: K,
    value: EditorState[K],
  ) {
    setEditor((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function updateContent(index: number, value: NotificationContentItem) {
    setEditor((current) => ({
      ...current,
      content: current.content.map((item, itemIndex) =>
        itemIndex === index ? value : item,
      ),
    }));
  }

  function addTextBlock() {
    setEditor((current) => ({
      ...current,
      content: [...current.content, { type: "text", value: "" }],
    }));
  }

  function addImageBlock() {
    setEditor((current) => ({
      ...current,
      content: [...current.content, { type: "image", url: "", alt: "" }],
    }));
  }

  function removeContentBlock(index: number) {
    setEditor((current) => ({
      ...current,
      content: current.content.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  async function handleImageUpload(
    index: number,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    try {
      const validWebp = await isRealWebp(file);

      if (!validWebp) {
        setError(
          "فقط فایل WebP واقعی با پسوند .webp مجاز است. فرمت و محتوای فایل باید معتبر باشد.",
        );
        return;
      }
    } catch {
      setError("بررسی فرمت تصویر ناموفق بود. لطفاً فایل دیگری انتخاب کنید.");
      return;
    }

    setUploadingIndex(index);
    setError("");

    try {
      const imageUrl = await uploadNotificationImage(file);

      setEditor((current) => ({
        ...current,
        content: current.content.map((item, itemIndex) =>
          itemIndex === index && item.type === "image"
            ? { ...item, url: imageUrl }
            : item,
        ),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "آپلود تصویر ناموفق بود.");
    } finally {
      setUploadingIndex(null);
    }
  }

  function validate() {
    if (!editor.title.trim()) return "عنوان اطلاعیه را وارد کنید.";
    if (!editor.senderName.trim()) return "نام ارسال‌کننده را وارد کنید.";
    if (!editor.content.length) return "حداقل یک بخش محتوا اضافه کنید.";

    for (const item of editor.content) {
      if (item.type === "text" && !item.value.trim()) {
        return "بخش‌های متنی نباید خالی باشند.";
      }

      if (item.type === "image" && !item.url.trim()) {
        return "ابتدا تصویر تمام بخش‌های تصویری را آپلود کنید.";
      }
    }

    if (
      !isEdit &&
      editor.audienceType === "user" &&
      parseAudienceIds(editor.audienceIds).length === 0
    ) {
      return "برای ارسال پیام محدود، حداقل یک شناسه کاربر وارد کنید.";
    }

    return "";
  }

  async function handleSave() {
    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    if (isEdit && !notificationId) {
      setError("شناسه اطلاعیه معتبر نیست.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (isEdit) {
        await updateNotification(notificationId!, {
          id: notificationId!,
          sender_name: editor.senderName.trim(),
          title: editor.title.trim(),
          content: editor.content,
          audience_type: editor.audienceType,
        });
      } else {
        const payload: CreateNotificationPayload = {
          sender_name: editor.senderName.trim(),
          title: editor.title.trim(),
          content: editor.content,
          audience_type: editor.audienceType,
        };

        if (editor.audienceType === "user") {
          payload.audience_ids_user = parseAudienceIds(editor.audienceIds);
        }

        await createNotification(payload);
      }

      router.push("/admin/notifications");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "ذخیره اطلاعیه ناموفق بود.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main dir="rtl" className="w-full px-0 py-4 text-white">
        <div className="mx-auto flex min-h-56 max-w-5xl flex-col items-center justify-center gap-3 px-2">
          <FiLoader size={28} className="animate-spin text-sky-300" />
          <p className="text-sm text-white/45">
            در حال دریافت اطلاعات اطلاعیه...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main dir="rtl" className="w-full px-0 pt-3 pb-0 text-white sm:pt-5">
      <div className="mx-auto w-full max-w-5xl space-y-3 px-2 sm:space-y-5 sm:px-3 lg:px-4">
        {/* Header */}
        <header className="flex flex-col gap-4 border-b border-white/[0.07] pb-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:pb-5">
          <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
            <Link
              href="/admin/notifications"
              aria-label="بازگشت به فهرست اطلاعیه‌ها"
              className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.025] text-white/60 transition hover:border-sky-400/25 hover:bg-sky-400/[0.06] hover:text-sky-200 sm:size-10"
            >
              <FiArrowRight size={19} />
            </Link>

            <div className="min-w-0">
              <div className="mb-1.5 flex items-center gap-2 text-sky-300">
                <FiBell size={15} />
                <span className="text-xs font-medium">مدیریت اطلاعیه‌ها</span>
              </div>

              <h1 className="text-lg font-bold sm:text-2xl">
                {isEdit ? "ویرایش اطلاعیه" : "ایجاد اطلاعیه جدید"}
              </h1>

              <p className="mt-1.5 text-xs leading-6 text-white/40 sm:text-sm">
                {isEdit
                  ? "اطلاعات و محتوای اطلاعیه را ویرایش کنید."
                  : "اطلاعات، مخاطبان و محتوای اطلاعیه جدید را تنظیم کنید."}
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5 text-xs text-white/40 sm:flex">
            <FiSave size={15} />
            تغییرات پس از ذخیره ثبت می‌شوند
          </div>
        </header>

        {/* Basic Information */}
        <section className="min-w-0 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 sm:rounded-2xl sm:p-5 lg:p-6">
          <div className="mb-4 sm:mb-5">
            <h2 className="text-sm font-bold sm:text-base">اطلاعات اصلی</h2>
            <p className="mt-1 text-xs text-white/35">
              عنوان و مشخصات ارسال‌کننده را وارد کنید.
            </p>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <div className="min-w-0">
              <label className="mb-2 block text-xs font-medium text-white/55">
                عنوان اطلاعیه
              </label>
              <input
                value={editor.title}
                onChange={(event) => updateEditor("title", event.target.value)}
                placeholder="مثلاً اطلاعیه جدید دانشگاه"
                className="h-11 w-full min-w-0 rounded-xl border border-white/[0.08] bg-black/10 px-3 text-sm outline-none transition placeholder:text-white/20 focus:border-sky-400/40 sm:h-12 sm:px-4"
              />
            </div>

            <div className="min-w-0">
              <label className="mb-2 block text-xs font-medium text-white/55">
                نام ارسال‌کننده
              </label>
              <input
                value={editor.senderName}
                onChange={(event) =>
                  updateEditor("senderName", event.target.value)
                }
                placeholder="Click University"
                className="h-11 w-full min-w-0 rounded-xl border border-white/[0.08] bg-black/10 px-3 text-sm outline-none transition placeholder:text-white/20 focus:border-sky-400/40 sm:h-12 sm:px-4"
              />
            </div>
          </div>
        </section>

        {/* Audience */}
        <section className="min-w-0 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 sm:rounded-2xl sm:p-5 lg:p-6">
          <div className="mb-4 sm:mb-5">
            <h2 className="text-sm font-bold sm:text-base">مخاطبان اطلاعیه</h2>
            <p className="mt-1 text-xs text-white/35">
              مشخص کنید اطلاعیه برای چه افرادی ارسال شود.
            </p>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            <button
              type="button"
              disabled={isEdit}
              onClick={() => updateEditor("audienceType", "all")}
              className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-right transition disabled:cursor-not-allowed disabled:opacity-60 sm:gap-4 sm:p-4 ${
                editor.audienceType === "all"
                  ? "border-sky-400/30 bg-sky-400/[0.07]"
                  : "border-white/[0.07] bg-white/[0.015] hover:bg-white/[0.04]"
              }`}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-300 sm:size-11">
                <FiGlobe size={20} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">همه کاربران</span>
                <span className="mt-1 block text-xs text-white/35">
                  اطلاعیه عمومی
                </span>
              </span>
            </button>

            <button
              type="button"
              disabled={isEdit}
              onClick={() => updateEditor("audienceType", "user")}
              className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-right transition disabled:cursor-not-allowed disabled:opacity-60 sm:gap-4 sm:p-4 ${
                editor.audienceType === "user"
                  ? "border-violet-400/30 bg-violet-400/[0.07]"
                  : "border-white/[0.07] bg-white/[0.015] hover:bg-white/[0.04]"
              }`}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300 sm:size-11">
                <FiUsers size={20} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">
                  کاربران منتخب
                </span>
                <span className="mt-1 block text-xs text-white/35">
                  ارسال پیام محدود
                </span>
              </span>
            </button>
          </div>

          {editor.audienceType === "user" && (
            <div className="mt-4 sm:mt-5">
              <label className="mb-2 block text-xs font-medium text-white/55">
                شناسه کاربران
              </label>
              <textarea
                value={editor.audienceIds}
                disabled={isEdit}
                onChange={(event) =>
                  updateEditor("audienceIds", event.target.value)
                }
                rows={4}
                placeholder={
                  "شناسه‌ها را با کاما یا خط جدید جدا کنید.\nمثلاً: 23, 24, 25"
                }
                className="w-full min-w-0 resize-y rounded-xl border border-white/[0.08] bg-black/10 p-3 text-sm leading-7 outline-none transition placeholder:text-white/20 focus:border-sky-400/40 disabled:opacity-50 sm:p-4"
              />
              <p className="mt-2 text-[11px] leading-6 text-white/30">
                شناسه‌ها باید ID واقعی کاربران در دیتابیس باشند.
              </p>
            </div>
          )}

          {isEdit && (
            <p className="mt-3 rounded-xl border border-amber-400/10 bg-amber-400/[0.04] p-3 text-xs leading-6 text-amber-200/65">
              نوع مخاطبان اطلاعیه در حالت ویرایش قابل تغییر نیست.
            </p>
          )}
        </section>

        {/* Content */}
        <section className="min-w-0 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 sm:rounded-2xl sm:p-5 lg:p-6">
          <div className="mb-4 flex flex-col gap-2 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold sm:text-base">محتوای اطلاعیه</h2>
              <p className="mt-1 text-xs text-white/35">
                متن و تصاویر را به ترتیب دلخواه اضافه کنید.
              </p>
            </div>
            <span className="text-xs text-white/30">
              {editor.content.length} بخش
            </span>
          </div>

          <div className="min-w-0 space-y-3 sm:space-y-4">
            {editor.content.map((item, index) => (
              <div
                key={index}
                className="min-w-0 rounded-xl border border-white/[0.07] bg-black/[0.12] p-3 sm:p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
                  <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-white/65">
                    {item.type === "text" ? (
                      <FiType className="shrink-0 text-sky-300" size={17} />
                    ) : (
                      <FiImage className="shrink-0 text-violet-300" size={17} />
                    )}
                    <span className="shrink-0">بخش {index + 1}</span>
                    <span className="truncate text-xs text-white/30">
                      {item.type === "text" ? "متن" : "تصویر"}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeContentBlock(index)}
                    aria-label={`حذف بخش ${index + 1}`}
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg text-white/35 transition hover:bg-rose-400/10 hover:text-rose-300"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>

                {item.type === "text" ? (
                  <textarea
                    value={item.value}
                    onChange={(event) =>
                      updateContent(index, {
                        type: "text",
                        value: event.target.value,
                      })
                    }
                    rows={5}
                    placeholder="متن این بخش را بنویسید..."
                    className="w-full min-w-0 resize-y rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-sm leading-8 outline-none transition placeholder:text-white/20 focus:border-sky-400/35 sm:p-4"
                  />
                ) : (
                  <div className="min-w-0 space-y-3 sm:space-y-4">
                    <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.13] bg-white/[0.015] px-3 py-4 text-center text-white/40 transition hover:border-sky-400/35 hover:bg-sky-400/[0.025] sm:min-h-32 sm:gap-3 sm:px-4">
                      {uploadingIndex === index ? (
                        <FiLoader
                          size={25}
                          className="animate-spin text-sky-300"
                        />
                      ) : (
                        <FiUploadCloud size={26} />
                      )}

                      <span className="text-xs sm:text-sm">
                        {uploadingIndex === index
                          ? "در حال آپلود تصویر..."
                          : item.url
                            ? "برای تغییر تصویر کلیک کنید"
                            : "انتخاب و آپلود تصویر"}
                      </span>

                      <span className="text-[10px] text-white/25 sm:text-[11px]">
                        فقط فرمت WebP واقعی مجاز است (.webp)
                      </span>

                      <input
                        type="file"
                        accept=".webp,image/webp"
                        disabled={uploadingIndex !== null}
                        onChange={(event) => handleImageUpload(index, event)}
                        className="hidden"
                      />
                    </label>

                    {item.url && (
                      <div className="min-w-0 overflow-hidden rounded-xl border border-white/[0.07] bg-black/20 p-2">
                        <img
                          key={item.url}
                          src={getNotificationImageUrl(item.url)}
                          alt={item.alt || "پیش‌نمایش تصویر اطلاعیه"}
                          onLoad={() => setError("")}
                          onError={() =>
                            setError(
                              `تصویر آپلود شده است، اما از آدرس زیر قابل نمایش نیست: ${getNotificationImageUrl(item.url)}`,
                            )
                          }
                          className="mx-auto max-h-64 w-full object-contain sm:max-h-80"
                        />
                      </div>
                    )}

                    <div className="min-w-0">
                      <label className="mb-2 block text-xs text-white/45">
                        توضیح تصویر (Alt)
                      </label>
                      <input
                        value={item.alt}
                        onChange={(event) =>
                          updateContent(index, {
                            ...item,
                            alt: event.target.value,
                          })
                        }
                        placeholder="توضیح کوتاه درباره تصویر"
                        className="h-10 w-full min-w-0 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 text-sm outline-none transition placeholder:text-white/20 focus:border-sky-400/35 sm:h-11 sm:px-4"
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:mt-5 sm:grid-cols-2 sm:gap-3">
            <button
              type="button"
              onClick={addTextBlock}
              className="inline-flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-2 text-xs text-white/65 transition hover:border-sky-400/25 hover:bg-sky-400/[0.05] hover:text-sky-200 sm:h-12 sm:text-sm"
            >
              <FiPlus size={16} />
              <FiType size={16} />
              افزودن بخش متنی
            </button>

            <button
              type="button"
              onClick={addImageBlock}
              className="inline-flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] px-2 text-xs text-white/65 transition hover:border-violet-400/25 hover:bg-violet-400/[0.05] hover:text-violet-200 sm:h-12 sm:text-sm"
            >
              <FiPlus size={16} />
              <FiImage size={16} />
              افزودن بخش تصویری
            </button>
          </div>
        </section>

        {/* Error */}
        {visibleError && (
          <div className="flex min-w-0 items-start gap-2.5 rounded-xl border border-rose-400/15 bg-rose-400/[0.06] p-3 text-xs leading-6 text-rose-200 sm:gap-3 sm:p-4 sm:text-sm">
            <FiAlertCircle className="mt-1 shrink-0" size={17} />
            <p className="min-w-0 flex-1 break-words">{visibleError}</p>

            {!invalidNotificationId && (
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="بستن پیام خطا"
                className="shrink-0 text-rose-200/50 transition hover:text-rose-200"
              >
                <FiX size={17} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <footer className="sticky bottom-0 z-20 w-full border-t border-white/[0.08] bg-[#080f1b]/95 px-2 py-2 backdrop-blur-xl sm:px-3 sm:py-3">
        <div className="mx-auto grid w-full max-w-5xl grid-cols-2 gap-2">
          <Link
            href="/admin/notifications"
            className="inline-flex h-10 min-w-0 items-center justify-center rounded-xl border border-white/[0.08] px-2 text-xs text-white/65 transition hover:bg-white/[0.05] hover:text-white sm:h-11 sm:text-sm"
          >
            انصراف
          </Link>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || uploadingIndex !== null || loading}
            className="inline-flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-2 text-xs font-semibold text-white transition hover:bg-sky-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:h-11 sm:gap-2 sm:text-sm"
          >
            {saving ? (
              <>
                <FiLoader size={16} className="animate-spin" />
                در حال ذخیره...
              </>
            ) : (
              <>
                <FiSave size={16} />
                {isEdit ? "ذخیره تغییرات" : "ایجاد اطلاعیه"}
              </>
            )}
          </button>
        </div>
      </footer>
    </main>
  );
}
