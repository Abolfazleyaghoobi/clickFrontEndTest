import { LuKeyRound, LuShieldCheck, LuUnlink } from "react-icons/lu";
import type { Permission, Role } from "../_types/roles.types";
import { formatNumber, permissionUsage } from "../_utils/roles";

export default function RolesStats({
  roles,
  permissions,
}: {
  roles: Role[];
  permissions: Permission[];
}) {
  const usage = permissionUsage(roles);
  const unused = permissions.filter((p) => !usage[p.id]).length;

  const items = [
    {
      label: "نقش‌ها",
      value: roles.length,
      Icon: LuShieldCheck,
      tone: "text-blue bg-blue/10",
    },
    {
      label: "دسترسی‌ها",
      value: permissions.length,
      Icon: LuKeyRound,
      tone: "text-violet-600 bg-violet-500/10 dark:text-violet-400",
    },
    {
      label: "دسترسی بدون نقش",
      value: unused,
      Icon: LuUnlink,
      tone: "text-amber-600 bg-amber-500/10 dark:text-amber-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
      {items.map(({ label, value, Icon, tone }) => (
        <div
          key={label}
          className="flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-black/[0.02] p-3.5 dark:bg-white/[0.03] sm:p-4"
        >
          <span
            aria-hidden
            className={`inline-flex size-11 shrink-0 items-center justify-center rounded-xl sm:size-10 ${tone}`}
          >
            <Icon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted">{label}</p>
            <p className="mt-0.5 text-xl font-black tabular-nums text-foreground sm:text-lg">
              {formatNumber(value)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
