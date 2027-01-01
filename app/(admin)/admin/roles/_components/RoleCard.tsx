import {
  LuCalendarDays,
  LuChevronDown,
  LuKeyRound,
  LuPencil,
  LuShieldCheck,
  LuTrash2,
} from "react-icons/lu";
import type { Role } from "../_types/roles.types";
import { formatDate, formatNumber, roleColor } from "../_utils/roles";

interface Props {
  role: Role;
  expanded: boolean;
  onToggle: () => void;
  onEdit: (role: Role) => void;
  onEditPermissions: (role: Role) => void;
  onDelete: (role: Role) => void;
}

/** متن سفید یا تیره روی رنگ نقش، بر اساس روشنی رنگ */
function readableOn(hex: string): string {
  let h = hex.replace("#", "");
  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#0b1220" : "#ffffff";
}

/** رنگ hex با شفافیت (دو رقم hex) */
function alpha(hex: string, a: string): string {
  let h = hex.replace("#", "");
  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  return `#${h}${a}`;
}

export default function RoleCard({
  role,
  expanded,
  onToggle,
  onEdit,
  onEditPermissions,
  onDelete,
}: Props) {
  const color = roleColor(role);
  const detailsId = `role-details-${role.id}`;

  return (
    <article
      style={{
        borderColor: alpha(color, expanded ? "cc" : "73"),
        backgroundImage: `linear-gradient(to left, ${alpha(color, expanded ? "1f" : "14")}, transparent 60%)`,
        boxShadow: expanded ? `0 0 22px ${alpha(color, "26")}` : undefined,
      }}
      className="relative overflow-hidden rounded-2xl border-2 bg-black/[0.02] transition-all duration-300 hover:brightness-110 dark:bg-white/[0.02] motion-reduce:transition-none"
    >
      {/* نوار رنگی لبهٔ راست */}
      <span
        aria-hidden
        style={{ backgroundColor: color }}
        className="absolute inset-y-0 right-0 w-1.5"
      />

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={detailsId}
        className="flex min-h-[76px] w-full touch-manipulation items-center gap-3 py-3.5 pl-3.5 pr-5 text-right transition-colors active:bg-black/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue dark:active:bg-white/[0.05] sm:py-4 sm:pl-4 sm:pr-6"
      >
        <span
          aria-hidden
          style={{
            backgroundColor: alpha(color, "26"),
            color,
            boxShadow: `inset 0 0 0 1px ${alpha(color, "59")}`,
          }}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl"
        >
          <LuShieldCheck className="size-5" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-black text-foreground sm:text-base">
            {role.name}
          </p>
          <span
            style={{
              backgroundColor: alpha(color, "26"),
              color,
              borderColor: alpha(color, "4d"),
            }}
            className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold"
          >
            <LuKeyRound className="shrink-0" aria-hidden />
            <span className="tabular-nums">
              {formatNumber(role.permissions.length)} دسترسی
            </span>
          </span>
        </div>

        <LuChevronDown
          aria-hidden
          style={expanded ? { color } : undefined}
          className={`size-5 shrink-0 text-muted transition-transform duration-300 motion-reduce:transition-none ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        id={detailsId}
        aria-hidden={!expanded}
        className={`grid transition-all duration-300 ease-out motion-reduce:transition-none ${
          expanded
            ? "visible grid-rows-[1fr] opacity-100"
            : "invisible grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            style={{ borderColor: alpha(color, "4d") }}
            className="space-y-3 border-t py-3.5 pl-3.5 pr-5 sm:py-4 sm:pl-4 sm:pr-6"
          >
            <div>
              <p className="mb-2 text-xs font-semibold text-muted">دسترسی‌ها</p>
              {role.permissions.length === 0 ? (
                <p
                  style={{ borderColor: alpha(color, "4d") }}
                  className="rounded-xl border border-dashed p-3 text-center text-xs text-muted"
                >
                  این نقش هنوز دسترسی‌ای ندارد.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {role.permissions.map((p) => (
                    <span
                      key={p.id}
                      dir="ltr"
                      style={{
                        borderColor: alpha(color, "59"),
                        backgroundColor: alpha(color, "14"),
                      }}
                      className="rounded-full border px-2.5 py-1 text-[11px] font-semibold text-foreground"
                    >
                      {p.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-muted">
              <LuCalendarDays className="shrink-0" aria-hidden />
              <time dateTime={role.createdAt}>{formatDate(role.createdAt)}</time>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => onEditPermissions(role)}
                style={{ backgroundColor: color, color: readableOn(color) }}
                className="inline-flex h-11 touch-manipulation items-center justify-center gap-2 rounded-xl text-sm font-bold transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue sm:text-xs"
              >
                <LuKeyRound aria-hidden />
                ویرایش دسترسی‌ها
              </button>
              <button
                type="button"
                onClick={() => onEdit(role)}
                style={{ borderColor: alpha(color, "66") }}
                className="inline-flex h-11 touch-manipulation items-center justify-center gap-2 rounded-xl border text-sm font-semibold text-foreground transition hover:bg-black/5 dark:hover:bg-white/10 sm:text-xs"
              >
                <LuPencil aria-hidden />
                ویرایش نقش
              </button>
              <button
                type="button"
                onClick={() => onDelete(role)}
                className="inline-flex h-11 touch-manipulation items-center justify-center gap-2 rounded-xl border border-rose-500/30 text-sm font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400 sm:text-xs"
              >
                <LuTrash2 aria-hidden />
                حذف
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
