"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  FiAlertTriangle,
  FiEdit3,
  FiMoreVertical,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { deleteCourse } from "../_services/courses.service";

interface CourseActionsProps {
  courseId: string;
  onDeleted: () => void;
}

export default function CourseActions({
  courseId,
  onDeleted,
}: CourseActionsProps) {
  const [open, setOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!deleteModal) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !deleting) {
        setDeleteModal(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [deleteModal, deleting]);

  useEffect(() => {
    if (!deleteModal) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [deleteModal]);

  const handleDelete = async () => {
    if (deleting) return;

    try {
      setDeleting(true);

      await deleteCourse(courseId);

      setDeleteModal(false);
      setOpen(false);

      onDeleted();
    } catch {
      alert("حذف دوره با خطا مواجه شد.");
      setDeleting(false);
    }
  };

  return (
    <>
      {/* Course Actions */}
      <div className="relative">
        <button
          type="button"
          aria-label="گزینه‌های دوره"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition hover:bg-white/[0.05] hover:text-white"
        >
          <FiMoreVertical size={17} />
        </button>

        {open && (
          <>
            <button
              type="button"
              aria-label="بستن منو"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 cursor-pointer"
            />

            <div className="absolute left-0 top-10 z-50 w-44 overflow-hidden rounded-xl border border-white/[0.08] bg-navy/95 p-1.5 shadow-[0_15px_50px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
              <Link
                href={`/admin/courses/${courseId}/edit`}
                onClick={() => setOpen(false)}
                className="flex h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-xs text-muted transition hover:bg-white/[0.05] hover:text-white"
              >
                <FiEdit3 size={15} />
                ویرایش دوره
              </Link>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setDeleteModal(true);
                }}
                className="flex h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-3 text-xs text-red-300 transition hover:bg-red-400/[0.07]"
              >
                <FiTrash2 size={15} />
                حذف دوره
              </button>
            </div>
          </>
        )}
      </div>

      {/* Delete Modal */}
      {deleteModal && (
        <DeleteModal
          deleting={deleting}
          onClose={() => {
            if (!deleting) setDeleteModal(false);
          }}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
}

interface DeleteModalProps {
  deleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

function DeleteModal({ deleting, onClose, onConfirm }: DeleteModalProps) {
  return createPortal(
    <div className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/90 p-5 backdrop-blur-md">
      <button
        type="button"
        aria-label="بستن"
        onClick={onClose}
        className="absolute inset-0 cursor-pointer"
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0d0d0d] shadow-[0_25px_100px_rgba(0,0,0,0.8)] animate-in fade-in zoom-in-95 duration-200">
        <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-red-500/10 blur-3xl" />

        <div className="relative p-6">
          {/* <div className="flex items-start justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-400/10 bg-red-400/[0.08] text-red-300">
              <FiAlertTriangle size={22} />
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-muted transition hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FiX size={18} />
            </button>
          </div> */}

          <div className="mt-5">
            <h3 className="text-lg font-bold text-white">حذف دوره</h3>

            <p className="mt-2 text-sm leading-6 text-muted">
              مطمئنی می‌خوای این دوره رو حذف کنی؟
              <br />
              این عملیات قابل بازگشت نیست.
            </p>
          </div>

          <div className="mt-7 flex gap-3">
            <button
              type="button"
              disabled={deleting}
              onClick={onClose}
              className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-sm font-medium text-muted transition hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              انصراف
            </button>

            <button
              type="button"
              disabled={deleting}
              onClick={onConfirm}
              className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-500/90 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FiTrash2 size={16} />

              {deleting ? "در حال حذف..." : "بله، حذف کن"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
