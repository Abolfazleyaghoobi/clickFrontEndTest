import { LuKeyRound, LuPencil, LuTrash2 } from "react-icons/lu";
import type { Permission } from "../_types/roles.types";
import { formatNumber } from "../_utils/roles";

interface Props {
  permission: Permission;
  usedBy: number;
  onEdit: (p: Permission) => void;
  onDelete: (p: Permission) => void;
}

export default function PermissionRow({
  permission,
  usedBy,
  onEdit,
  onDelete,
}: Props) {
  return (
    <article className="flex items-center gap-3 rounded-2xl border border-border bg-black/[0.02] p-3 dark:bg-white/[0.03] sm:p-3.5">
      <span
        aria-hidden
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400"
      >
        <LuKeyRound className="size-5" />
      </span>

      <div className="min-w-0 flex-1">
        <p dir="ltr" className="truncate text-right text-sm font-bold text-foreground">
          {permission.name}
        </p>
        <p className="mt-0.5 text-xs text-muted">
          {usedBy > 0
            ? `در ${formatNumber(usedBy)} نقش استفاده شده`
            : "در هیچ نقشی استفاده نشده"}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onEdit(permission)}
          aria-label="ویرایش دسترسی"
          className="inline-flex size-11 touch-manipulation items-center justify-center rounded-xl text-muted transition hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10 sm:size-10"
        >
          <LuPencil className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => onDelete(permission)}
          aria-label="حذف دسترسی"
          className="inline-flex size-11 touch-manipulation items-center justify-center rounded-xl text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400 sm:size-10"
        >
          <LuTrash2 className="size-4" aria-hidden />
        </button>
      </div>
    </article>
  );
}
