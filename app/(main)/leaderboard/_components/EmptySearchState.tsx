import { HiOutlineFaceFrown } from "react-icons/hi2";

interface EmptySearchStateProps {
  query: string;
}

export default function EmptySearchState({ query }: EmptySearchStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-white/[0.015] py-14 text-center">
      <HiOutlineFaceFrown className="h-8 w-8 text-muted" />
      <p className="text-sm text-muted">
        کاربری با یوزرنیم «{query}» پیدا نشد.
      </p>
    </div>
  );
}
