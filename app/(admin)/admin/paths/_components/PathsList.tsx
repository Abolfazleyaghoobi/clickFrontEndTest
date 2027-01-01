import { SearchX } from "lucide-react";
import type { Path } from "../_types/path.types";
import PathCard from "./PathCard";

type Props = {
  paths: Path[];
  onDelete: (pathId: string) => Promise<void>;
};

export default function PathsList({ paths, onDelete }: Props) {
  if (!paths.length) {
    return (
      <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-navy px-5 py-8 text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-xl border border-blue/20 bg-blue/10">
          <SearchX className="size-5 text-sky" />
        </div>

        <h3 className="text-sm font-semibold text-white">مسیری پیدا نشد</h3>

        <p className="mt-2 max-w-xs text-xs leading-6 text-muted">
          نتیجه‌ای برای جستجو یا فیلتر انتخاب‌شده پیدا نشد. عبارت جستجو یا فیلتر
          را تغییر بده.
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-white/65">فهرست مسیرها</h2>

        <span className="rounded-lg border border-border bg-navy px-2.5 py-1 text-xs tabular-nums text-muted">
          {paths.length.toLocaleString("fa-IR")} مسیر
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {paths.map((path) => (
          <PathCard key={path.id} path={path} onDelete={onDelete} />
        ))}
      </div>
    </section>
  );
}
