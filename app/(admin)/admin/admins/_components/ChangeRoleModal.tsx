"use client";

import { useState } from "react";
import {
  changeMentorRole,
  removeMentorRole,
} from "../_services/admins.service";
import type { Mentor, RoleInfo } from "../_types/admin.types";
import { mentorName } from "../_utils/admins";
import FormError from "./FormError";
import Modal from "./Modal";
import RolePicker from "./RolePicker";

interface Props {
  admin: Mentor;
  roles: RoleInfo[];
  onClose: () => void;
  onDone: (id: string, role: RoleInfo | null) => void;
}

export default function ChangeRoleModal({
  admin,
  roles,
  onClose,
  onDone,
}: Props) {
  const [roleId, setRoleId] = useState(admin.role ? String(admin.role.id) : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (admin.role && String(admin.role.id) === roleId) {
      return onClose();
    }

    if (!admin.role && !roleId) {
      return onClose();
    }

    setBusy(true);
    setError(null);

    try {
      if (!roleId) {
        await removeMentorRole(admin.id);
        onDone(admin.id, null);
        onClose();
        return;
      }

      const returned = await changeMentorRole({
        mentorId: admin.id,
        roleId,
      });

      const fallback = roles.find((r) => String(r.id) === roleId);
      const role = returned ?? fallback;

      if (!role) {
        throw new Error("پاسخ معتبری از سرور دریافت نشد.");
      }

      onDone(admin.id, {
        ...role,
        color: role.color ?? fallback?.color ?? null,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تغییر نقش ناموفق بود.");
      setBusy(false);
    }
  }

  return (
    <Modal
      title={`تغییر نقش «${mentorName(admin)}»`}
      onClose={onClose}
      busy={busy}
      wide
    >
      <div className="space-y-4">
        <RolePicker
          roles={roles}
          value={roleId}
          optional
          onChange={setRoleId}
        />

        <FormError text={error} />

        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="inline-flex h-12 w-full touch-manipulation items-center justify-center rounded-xl bg-blue text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "در حال ذخیره..." : "ذخیرهٔ نقش"}
        </button>
      </div>
    </Modal>
  );
}
