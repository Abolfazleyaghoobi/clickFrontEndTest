"use client";

import { useState } from "react";
import { createRole, updateRole } from "../_services/roles.service";
import type { Permission, Role } from "../_types/roles.types";
import { DEFAULT_ROLE_COLOR, roleColor } from "../_utils/roles";
import ColorPicker from "./ColorPicker";
import FormError from "./FormError";
import Modal from "./Modal";
import PermissionPicker from "./PermissionPicker";

interface Props {
  role: Role | null; // null = ایجاد
  permissions: Permission[];
  onClose: () => void;
  onDone: (text: string) => void;
}

export default function RoleFormModal({
  role,
  permissions,
  onClose,
  onDone,
}: Props) {
  const [name, setName] = useState(role?.name ?? "");
  const [color, setColor] = useState(role ? roleColor(role) : DEFAULT_ROLE_COLOR);
  const [selected, setSelected] = useState<string[]>(
    role?.permissions.map((p) => p.id) ?? [],
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();

    const trimmed = name.trim();
    if (!trimmed) return setError("نام نقش را وارد کنید.");
    if ([...trimmed].length < 2) {
      return setError("نام نقش باید بیشتر از یک حرف باشد.");
    }

    setBusy(true);
    setError(null);

    try {
      const payload = { name, color, permissionIds: selected };

      if (role) await updateRole(role.id, payload);
      else await createRole(payload);

      onDone(role ? "نقش با موفقیت ویرایش شد." : "نقش با موفقیت ایجاد شد.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ذخیرهٔ نقش ناموفق بود.");
      setBusy(false);
    }
  }

  return (
    <Modal title={role ? "ویرایش نقش" : "نقش جدید"} onClose={onClose} busy={busy} wide>
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-muted">نام نقش</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={50}
            placeholder="مثلاً مدیر محتوا"
            className="h-11 w-full rounded-xl border border-border bg-transparent px-3 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
        </label>

        <div>
          <span className="mb-2 block text-xs font-semibold text-muted">رنگ نقش</span>
          <ColorPicker value={color} onChange={setColor} />
        </div>

        <div>
          <span className="mb-2 block text-xs font-semibold text-muted">دسترسی‌ها</span>
          <PermissionPicker
            permissions={permissions}
            selected={selected}
            onChange={setSelected}
          />
        </div>

        <FormError text={error} />

        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-12 w-full touch-manipulation items-center justify-center rounded-xl bg-blue text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "در حال ذخیره..." : role ? "ذخیرهٔ تغییرات" : "ایجاد نقش"}
        </button>
      </form>
    </Modal>
  );
}
