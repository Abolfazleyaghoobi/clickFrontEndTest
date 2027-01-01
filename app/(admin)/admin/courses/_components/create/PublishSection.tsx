"use client";

import { FiCheck } from "react-icons/fi";

interface PublishSectionProps {
  isPublished: boolean;
  onChange: () => void;
}

export default function PublishSection({
  isPublished,
  onChange,
}: PublishSectionProps) {
  return (
    <section className="rounded-[28px] border border-white/[0.07] bg-white/[0.025] p-5 backdrop-blur-xl sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
            <FiCheck size={19} />
          </div>

          <div>
            <h2 className="font-semibold text-white">انتشار دوره</h2>

            <p className="mt-1 max-w-xl text-xs leading-6 text-muted">
              می‌توانید دوره را به صورت پیش‌نویس ذخیره کنید و بعداً منتشر کنید.
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isPublished}
          onClick={onChange}
          className="flex items-center gap-3 self-start sm:self-auto"
        >
          <span
            className={`relative h-7 w-12 rounded-full transition-colors ${
              isPublished ? "bg-blue" : "bg-white/[0.08]"
            }`}
          >
            <span
              className={`absolute right-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                isPublished ? "-translate-x-5" : "translate-x-0"
              }`}
            />
          </span>

          <span className="text-sm text-white">
            {isPublished ? "منتشر شود" : "پیش‌نویس"}
          </span>
        </button>
      </div>
    </section>
  );
}
