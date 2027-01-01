"use client";

import { ChangeEvent } from "react";
import { FiImage, FiPlus, FiTrash2 } from "react-icons/fi";

type CourseImageUploadProps = {
  imagePreviews: string[];

  imageError: string | null;

  onImageChange: (event: ChangeEvent<HTMLInputElement>) => void;

  onRemoveImage: (index: number) => void;
};

export default function CourseImageUpload({
  imagePreviews,
  imageError,
  onImageChange,
  onRemoveImage,
}: CourseImageUploadProps) {
  return (
    <div>
      <label className="mb-2.5 block text-sm font-medium text-white">
        تصاویر دوره
      </label>

      {imagePreviews.length > 0 ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {imagePreviews.map((preview, index) => (
              <div
                key={`${preview}-${index}`}
                className="group relative aspect-video overflow-hidden rounded-xl border border-white/[0.08] bg-black/20"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt={`تصویر دوره ${index + 1}`}
                  className="h-full w-full object-cover"
                />

                {index === 0 && (
                  <span className="absolute right-2 top-2 rounded-lg bg-black/70 px-2 py-1 text-[10px] text-white backdrop-blur-sm">
                    تصویر اصلی
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onRemoveImage(index)}
                  className="absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/80 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100 hover:bg-red-500"
                  aria-label="حذف تصویر"
                >
                  <FiTrash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <label className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.12] text-xs text-muted transition hover:border-blue/40 hover:bg-blue/[0.03] hover:text-white">
            <FiPlus size={16} />
            افزودن تصاویر بیشتر
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={onImageChange}
            />
          </label>

          <p className="text-[11px] text-muted">
            {imagePreviews.length} تصویر انتخاب شده
          </p>
        </div>
      ) : (
        <label className="group flex min-h-[230px] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/[0.12] bg-black/20 transition hover:border-blue/40 hover:bg-blue/[0.03]">
          <div className="flex flex-col items-center px-5 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue/10 text-sky transition group-hover:bg-blue/15">
              <FiImage size={24} />
            </div>

            <p className="text-sm font-medium text-white">
              تصاویر دوره را انتخاب کنید
            </p>

            <p className="mt-2 text-xs leading-6 text-muted">
              هر تعداد تصویر که می‌خواهید انتخاب کنید
              <br />
              PNG، JPG یا WEBP
              <br />
              حداکثر 5MB برای هر تصویر
            </p>
          </div>

          <input
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={onImageChange}
          />
        </label>
      )}

      {imageError && <p className="mt-2 text-xs text-red-400">{imageError}</p>}
    </div>
  );
}
