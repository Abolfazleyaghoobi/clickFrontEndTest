"use client";

import { useState } from "react";
import {
  createPermission,
  updatePermission,
} from "../_services/roles.service";
import type { Permission } from "../_types/roles.types";
import FormError from "./FormError";
import Modal from "./Modal";

interface Props {
  permission: Permission | null; // null = ایجاد
  onClose: () => void;
  onDone: (text: string) => void;
}

export default function PermissionFormModal({
  permission,
  onClose,
  onDone,
}: Props) {
  const [name, setName] = useState(permission?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();

    const trimmed = name.trim();
    if (!trimmed) return setError("نام دسترسی را وارد کنید.");
    if ([...trimmed].length < 2) {
      return setError("نام دسترسی باید بیشتر از یک حرف باشد.");
    }

    setBusy(true);
    setError(null);

    try {
      if (permission) await updatePermission(permission.id, { name });
      else await createPermission({ name });

      onDone(
        permission ? "دسترسی با موفقیت ویرایش شد." : "دسترسی با موفقیت ایجاد شد.",
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ذخیرهٔ دسترسی ناموفق بود.");
      setBusy(false);
    }
  }

  return (
    <Modal
      title={permission ? "ویرایش دسترسی" : "دسترسی جدید"}
      onClose={onClose}
      busy={busy}
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-muted">
            نام دسترسی
          </span>
          <input
            dir="ltr"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            placeholder="createCourse"
            className="h-11 w-full rounded-xl border border-border bg-transparent px-3 text-right text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
          <span className="mt-1.5 block text-[11px] leading-5 text-muted">
            برای خوانایی بهتر از نام انگلیسی استفاده کنید، مثل createCourse.
          </span>
        </label>

        <FormError text={error} />

        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-12 w-full touch-manipulation items-center justify-center rounded-xl bg-blue text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "در حال ذخیره..." : permission ? "ذخیرهٔ تغییرات" : "ایجاد دسترسی"}
        </button>
      </form>
    </Modal>
  );
}
