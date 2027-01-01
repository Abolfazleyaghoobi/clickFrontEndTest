"use client";

import { FiCheck, FiFileText } from "react-icons/fi";

import CourseImageUpload from "./CourseImageUpload";

type Path = {
  id: string;
  title: string;
  description: string;
};

type CourseInfoProps = {
  title: string;
  description: string;

  selectedPaths: string[];

  imagePreviews: string[];

  imageError: string | null;

  paths: Path[];

  onTitleChange: (value: string) => void;

  onDescriptionChange: (value: string) => void;

  onPathChange: (pathId: string) => void;

  onImageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;

  onRemoveImage: (index: number) => void;
};

export default function CourseInfo({
  title,
  description,
  selectedPaths,
  imagePreviews,
  imageError,
  paths,

  onTitleChange,
  onDescriptionChange,
  onPathChange,
  onImageChange,
  onRemoveImage,
}: CourseInfoProps) {
  return (
    <section className="rounded-[28px] border border-white/[0.07] bg-white/[0.025] p-5 backdrop-blur-xl sm:p-7">
      <div className="mb-7 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue/10 text-sky">
          <FiFileText size={19} />
        </div>

        <div>
          <h2 className="font-semibold text-white">اطلاعات دوره</h2>

          <p className="mt-1 text-xs text-muted">
            اطلاعات اصلی دوره را وارد کنید.
          </p>
        </div>
      </div>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-7">
          <div>
            <label className="mb-2.5 block text-sm font-medium text-white">
              نام دوره
            </label>

            <input
              value={title}
              onChange={(event) => onTitleChange(event.target.value)}
              placeholder="مثلاً: آموزش کامل HTML"
              className="h-12 w-full rounded-2xl border border-white/[0.08] bg-black/20 px-4 text-sm text-white outline-none transition placeholder:text-muted/60 focus:border-blue/60 focus:ring-4 focus:ring-blue/10"
            />
          </div>

          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <label className="text-sm font-medium text-white">
                توضیحات دوره
              </label>

              <span className="text-[11px] text-muted">
                {description.length}/1000
              </span>
            </div>

            <textarea
              value={description}
              maxLength={1000}
              rows={7}
              onChange={(event) => onDescriptionChange(event.target.value)}
              placeholder="توضیح کاملی درباره این دوره بنویسید..."
              className="min-h-[180px] w-full resize-y rounded-2xl border border-white/[0.08] bg-black/20 p-4 text-sm leading-7 text-white outline-none transition placeholder:text-muted/60 focus:border-blue/60 focus:ring-4 focus:ring-blue/10"
            />

            <p className="mt-2 text-xs text-muted">
              این توضیحات به دانشجو درباره محتوای کلی دوره نمایش داده می‌شود.
            </p>
          </div>

          <div>
            <label className="mb-2.5 block text-sm font-medium text-white">
              مسیرهای آموزشی
            </label>

            <div className="grid gap-3 sm:grid-cols-3">
              {paths.map((path) => {
                const selected = selectedPaths.includes(path.id);

                return (
                  <button
                    key={path.id}
                    type="button"
                    onClick={() => onPathChange(path.id)}
                    aria-pressed={selected}
                    className={`rounded-2xl border p-4 text-right transition-all duration-200 ${
                      selected
                        ? "border-blue/50 bg-blue/10 shadow-[0_10px_30px_rgba(23,105,255,0.08)]"
                        : "border-white/[0.07] bg-white/[0.02] hover:border-white/[0.14] hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {path.title}
                        </p>

                        <p className="mt-1 text-[11px] text-muted">
                          {path.description}
                        </p>
                      </div>

                      <div
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? "border-blue bg-blue text-white"
                            : "border-white/10"
                        }`}
                      >
                        {selected && <FiCheck size={12} />}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <CourseImageUpload
          imagePreviews={imagePreviews}
          imageError={imageError}
          onImageChange={onImageChange}
          onRemoveImage={onRemoveImage}
        />
      </div>
    </section>
  );
}
