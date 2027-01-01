"use client";

import { FiLink, FiPlus, FiTrash2 } from "react-icons/fi";
import type { TextItem, VideoItem } from "../../_types/course.types";
import { smallInputClass } from "../../_constants/course.constants";

export function TextListEditor({
  items,
  onChange,
  placeholder,
  addLabel,
}: {
  items: TextItem[];
  onChange: (items: TextItem[]) => void;
  placeholder: string;
  addLabel: string;
}) {
  return (
    <div className="space-y-3">
      {items.length === 0 && (
        <p className="rounded-xl border border-dashed border-white/[0.08] px-4 py-5 text-center text-xs text-muted">
          هنوز موردی اضافه نشده. برای شروع دکمه زیر را بزنید.
        </p>
      )}

      {items.map((item, index) => (
        <div key={item.id} className="flex items-center gap-2">
          <span className="w-5 shrink-0 text-center text-xs text-muted">
            {index + 1}
          </span>

          <input
            value={item.text}
            onChange={(e) =>
              onChange(
                items.map((i) =>
                  i.id === item.id ? { ...i, text: e.target.value } : i,
                ),
              )
            }
            placeholder={placeholder}
            className={smallInputClass}
          />

          <button
            type="button"
            aria-label="حذف"
            onClick={() => onChange(items.filter((i) => i.id !== item.id))}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted transition hover:bg-red-500/10 hover:text-red-400"
          >
            <FiTrash2 size={15} />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={() =>
          onChange([
            ...items,
            {
              id: crypto.randomUUID(),
              text: "",
            },
          ])
        }
        className="inline-flex items-center gap-2 rounded-lg px-1 py-1 text-xs font-medium text-sky transition hover:text-white"
      >
        <FiPlus size={15} />
        {addLabel}
      </button>
    </div>
  );
}

export function VideoListEditor({
  videos,
  onChange,
}: {
  videos: VideoItem[];
  onChange: (videos: VideoItem[]) => void;
}) {
  const update = (id: string, field: "title" | "url", value: string) =>
    onChange(
      videos.map((video) =>
        video.id === id
          ? {
              ...video,
              [field]: value,
            }
          : video,
      ),
    );

  return (
    <div className="space-y-3">
      {videos.length === 0 && (
        <p className="rounded-xl border border-dashed border-white/[0.08] px-4 py-5 text-center text-xs text-muted">
          هنوز ویدئویی اضافه نشده. برای شروع دکمه زیر را بزنید.
        </p>
      )}

      {videos.map((video, index) => (
        <div
          key={video.id}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs text-muted">ویدئوی {index + 1}</span>

            <button
              type="button"
              aria-label="حذف ویدئو"
              onClick={() =>
                onChange(videos.filter((item) => item.id !== video.id))
              }
              className="text-muted transition hover:text-red-400"
            >
              <FiTrash2 size={15} />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={video.title}
              onChange={(e) => update(video.id, "title", e.target.value)}
              placeholder="عنوان ویدئو"
              className={smallInputClass}
            />

            <div className="relative">
              <FiLink
                size={15}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                dir="ltr"
                value={video.url}
                onChange={(e) => update(video.id, "url", e.target.value)}
                placeholder="https://..."
                className={`${smallInputClass} pl-3 pr-9`}
              />
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() =>
          onChange([
            ...videos,
            {
              id: crypto.randomUUID(),
              title: "",
              url: "",
            },
          ])
        }
        className="inline-flex items-center gap-2 rounded-lg px-1 py-1 text-xs font-medium text-sky transition hover:text-white"
      >
        <FiPlus size={15} />
        افزودن ویدئو
      </button>
    </div>
  );
}
