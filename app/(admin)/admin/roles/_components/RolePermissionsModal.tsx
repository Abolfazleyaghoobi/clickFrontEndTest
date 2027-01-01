"use client";

import { useState } from "react";
import { updateRolePermissions } from "../_services/roles.service";
import type { Permission, Role } from "../_types/roles.types";
import FormError from "./FormError";
import Modal from "./Modal";
import PermissionPicker from "./PermissionPicker";

interface Props {
  role: Role;
  permissions: Permission[];
  onClose: () => void;
  onDone: (text: string) => void;
}

export default function RolePermissionsModal({
  role,
  permissions,
  onClose,
  onDone,
}: Props) {
  const [selected, setSelected] = useState<string[]>(
    role.permissions.map((p) => p.id),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);

    try {
      await updateRolePermissions(role.id, selected);
      onDone("دسترسی‌های نقش به‌روزرسانی شد.");
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "به‌روزرسانی دسترسی‌ها ناموفق بود.",
      );
      setBusy(false);
    }
  }

  return (
    <Modal title={`دسترسی‌های «${role.name}»`} onClose={onClose} busy={busy} wide>
      <div className="space-y-4">
        <PermissionPicker
          permissions={permissions}
          selected={selected}
          onChange={setSelected}
        />

        <FormError text={error} />

        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="inline-flex h-12 w-full touch-manipulation items-center justify-center rounded-xl bg-blue text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "در حال ذخیره..." : "ذخیرهٔ دسترسی‌ها"}
        </button>
      </div>
    </Modal>
  );
}
