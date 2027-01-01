import type { ReactNode } from "react";
import { HiOutlineExclamationCircle } from "react-icons/hi2";

type FieldProps = {
  id: string;
  label: string;
  icon: ReactNode;
  error?: string;
  hint?: ReactNode;
  trailing?: ReactNode;
  children: ReactNode;
};

export default function Field({
  id,
  label,
  icon,
  error,
  hint,
  trailing,
  children,
}: FieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium text-muted"
      >
        {label}
      </label>

      <div
        className={`
          group flex items-center gap-2.5 rounded-xl border px-3.5 py-3
          transition-colors duration-200
          ${
            error
              ? "border-red-400/50 bg-red-500/[0.04]"
              : "border-border bg-white/[0.02] focus-within:border-blue/50 focus-within:bg-white/[0.04]"
          }
        `}
      >
        <span
          className={`
            shrink-0 transition-colors duration-200
            ${
              error ? "text-red-400" : "text-muted group-focus-within:text-blue"
            }
          `}
        >
          {icon}
        </span>

        {children}
        {trailing}
      </div>

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-5 text-red-400"
        >
          <HiOutlineExclamationCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className="mt-1.5 text-[11px] leading-5 text-muted/80"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
