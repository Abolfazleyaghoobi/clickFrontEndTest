"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpLeft,
  BookOpen,
  Pencil,
  Trash2,
  Loader2,
  X,
  AlertTriangle,
} from "lucide-react";

import type { Path } from "../_types/path.types";

type Props = {
  path: Path;
  onDelete: (pathId: string) => Promise<void>;
};

export default function PathCard({ path, onDelete }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleting(true);
    setDeleteError(null);

    try {
      await onDelete(path.id);
      setConfirmDelete(false);
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "حذف مسیر ناموفق بود.",
      );
    } finally {
      setDeleting(false);
    }
  }

  function closeModal() {
    if (deleting) return;

    setConfirmDelete(false);
    setDeleteError(null);
  }

  return (
    <>
      <article className="group overflow-hidden rounded-2xl border border-border bg-navy transition-all duration-300 hover:-translate-y-0.5 hover:border-blue/40">
        <div className="relative h-36 overflow-hidden bg-gradient-to-br from-[#102a52] via-[#0d2040] to-[#08111f]">
          {path.image ? (
            <img
              src={path.image}
              alt={path.title}
              className="size-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-5xl font-bold text-blue/30">
                {path.title.charAt(0)}
              </span>
            </div>
          )}

          <span
            className={[
              "absolute left-4 top-4 rounded-full px-2.5 py-1 text-[10px] font-medium backdrop-blur-md",
              path.isPublished
                ? "bg-emerald-400/10 text-emerald-300"
                : "bg-amber-400/10 text-amber-300",
            ].join(" ")}
          >
            {path.isPublished ? "منتشر شده" : "پیش‌نویس"}
          </span>
        </div>

        <div className="p-5">
          <div className="min-h-[92px]">
            <h2 className="text-[16px] font-semibold tracking-tight text-white">
              {path.title}
            </h2>

            <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-muted">
              {path.description}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <div className="flex items-center gap-2 text-xs text-muted">
              <BookOpen className="size-3.5 text-sky" />
              <span>{path.coursesCount} دوره</span>
            </div>

            <span className="text-[11px] text-muted">
              {new Date(path.updatedAt).toLocaleDateString("fa-IR")}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <Link
              href={`/admin/paths/${path.id}`}
              className="group/button flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue text-xs font-medium text-white transition hover:bg-blue/85"
            >
              مشاهده مسیر
              <ArrowUpLeft className="size-3.5 transition-transform group-hover/button:-translate-x-0.5 group-hover/button:-translate-y-0.5" />
            </Link>

            <Link
              href={`/admin/paths/${path.id}/edit`}
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border text-muted transition hover:border-blue/40 hover:bg-blue/10 hover:text-sky"
              aria-label="ویرایش مسیر"
            >
              <Pencil className="size-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => {
                setDeleteError(null);
                setConfirmDelete(true);
              }}
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-rose-400/20 text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-400/10"
              aria-label="حذف مسیر"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        </div>
      </article>

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`delete-title-${path.id}`}
            aria-describedby={`delete-description-${path.id}`}
            className="w-full max-w-md animate-in fade-in zoom-in-95 duration-200 rounded-2xl border border-border bg-navy p-6 shadow-2xl shadow-black/30"
          >
            <div className="mt-5">
              <h3
                id={`delete-title-${path.id}`}
                className="text-base font-semibold text-white"
              >
                حذف مسیر یادگیری
              </h3>

              <p
                id={`delete-description-${path.id}`}
                className="mt-3 text-sm leading-7 text-muted"
              >
                آیا از حذف مسیر{" "}
                <span className="font-semibold text-white">«{path.title}»</span>{" "}
                اطمینان داری؟
                <br />
                این عملیات قابل بازگشت نیست.
              </p>
            </div>

            {deleteError && (
              <div className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-3 py-2.5 text-xs leading-6 text-rose-300">
                {deleteError}
              </div>
            )}

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 text-sm font-medium text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    در حال حذف...
                  </>
                ) : (
                  <>
                    <Trash2 className="size-4" />
                    بله، حذف شود
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={closeModal}
                disabled={deleting}
                className="h-11 cursor-pointer rounded-xl border border-border bg-navy-dark px-5 text-sm font-medium text-muted transition hover:border-blue/40 hover:bg-blue/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
