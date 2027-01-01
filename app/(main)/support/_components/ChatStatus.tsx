import {
  FiAlertTriangle,
  FiLoader,
  FiRefreshCw,
  FiLogIn,
} from "react-icons/fi";
import Link from "next/link";

export interface ChatProblem {
  title: string;
  detail?: string;
  code?: string;
  loading?: boolean;
}

interface Props extends ChatProblem {
  compact?: boolean;
  onRetry: () => void;
  unauthorized?: boolean;
}

export default function ChatStatus({
  title,
  detail,
  code,
  loading,
  compact,
  onRetry,
  unauthorized,
}: Props) {
  const Icon = loading ? FiLoader : FiAlertTriangle;

  return (
    <div
      role={loading ? "status" : "alert"}
      className={
        compact
          ? "mx-auto flex w-[calc(100%-1.5rem)] max-w-4xl items-center gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-right"
          : "m-auto flex max-w-xs flex-col items-center gap-3 px-6 py-10 text-center"
      }
    >
      <Icon
        size={compact ? 20 : 40}
        className={`shrink-0 ${
          loading ? "animate-spin text-sky" : "text-amber-400"
        }`}
      />

      <div className={compact ? "min-w-0 flex-1" : ""}>
        <p
          className={`font-semibold text-white ${
            compact ? "text-xs" : "text-base"
          }`}
        >
          {title}
        </p>

        {detail && (
          <p className="mt-1 text-xs leading-6 text-muted">{detail}</p>
        )}

        {code && !compact && !unauthorized && (
          <p dir="ltr" className="mt-1 text-[10px] text-muted/70">
            {code}
          </p>
        )}
      </div>

      {!loading &&
        (unauthorized ? (
          <Link
            href="/login"
            className="flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-blue px-4 py-2 text-xs font-semibold text-white hover:bg-sky"
          >
            <FiLogIn size={14} />
            ورود / ثبت‌نام
          </Link>
        ) : (
          <button
            type="button"
            onClick={onRetry}
            className="flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-blue px-4 py-2 text-xs font-semibold text-white hover:bg-sky"
          >
            <FiRefreshCw size={14} />
            تلاش مجدد
          </button>
        ))}
    </div>
  );
}
