import { LuCheck } from "react-icons/lu";
import type { RoleInfo } from "../_types/admin.types";
import { alpha, roleColor } from "../_utils/admins";

export default function RolePicker({
  roles,
  value,
  onChange,
  optional = false,
}: {
  roles: RoleInfo[];
  value: string;
  onChange: (id: string) => void;
  optional?: boolean;
}) {
  if (roles.length === 0 && !optional) {
    return (
      <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs leading-6 text-muted">
        هنوز نقشی ساخته نشده است. اول از صفحهٔ «نقش‌ها و دسترسی‌ها» یک نقش بسازید.
      </p>
    );
  }

  return (
    <div>
      <div role="radiogroup" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {optional && (
          <button
            type="button"
            role="radio"
            aria-checked={value === ""}
            onClick={() => onChange("")}
            className={`flex min-h-12 touch-manipulation items-center gap-2.5 rounded-xl border-2 px-3 text-right text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue ${
              value === ""
                ? "border-blue bg-blue/10 text-foreground"
                : "border-border bg-transparent text-muted hover:border-blue/50"
            }`}
          >
            <span
              aria-hidden
              className="size-3 shrink-0 rounded-full border border-current"
            />
            <span className="min-w-0 flex-1">بدون نقش</span>
            {value === "" && (
              <LuCheck aria-hidden className="size-4 shrink-0 text-blue" />
            )}
          </button>
        )}

        {roles.map((role) => {
          const color = roleColor(role);
          const on = value === String(role.id);

          return (
            <button
              key={role.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(String(role.id))}
              style={{
                borderColor: on ? color : alpha(color, "59"),
                backgroundColor: on ? alpha(color, "26") : alpha(color, "0d"),
              }}
              className="flex min-h-12 touch-manipulation items-center gap-2.5 rounded-xl border-2 px-3 text-right text-sm font-semibold text-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
            >
              <span
                aria-hidden
                style={{ backgroundColor: color }}
                className="size-3 shrink-0 rounded-full"
              />
              <span className="min-w-0 flex-1 truncate">{role.name}</span>
              {on && (
                <LuCheck
                  aria-hidden
                  className="size-4 shrink-0"
                  style={{ color }}
                />
              )}
            </button>
          );
        })}
      </div>

      {optional && roles.length === 0 && (
        <p className="mt-2 text-xs leading-6 text-muted">
          هنوز نقشی ساخته نشده است؛ می‌توانید ادمین را بدون نقش نگه دارید.
        </p>
      )}
    </div>
  );
}
