import { LuSearch } from "react-icons/lu";
import type { StatusFilter, TypeFilter } from "../_types/payment.types";
import Select, { type SelectOption } from "./Select";

interface Props {
  search: string;
  status: StatusFilter;
  type: TypeFilter;
  counts: Record<StatusFilter, number>;
  onSearch: (v: string) => void;
  onStatus: (v: StatusFilter) => void;
  onType: (v: TypeFilter) => void;
}

const TYPE_OPTIONS: SelectOption<TypeFilter>[] = [
  { value: "all", label: "همه نوع‌ها" },
  { value: "green", label: "استپ سبز", dot: "bg-emerald-500" },
  { value: "purple", label: "استپ بنفش", dot: "bg-violet-500" },
];

export default function PaymentFilters({
  search,
  status,
  type,
  counts,
  onSearch,
  onStatus,
  onType,
}: Props) {
  const statusOptions: SelectOption<StatusFilter>[] = [
    { value: "all", label: "همه وضعیت‌ها", count: counts.all },
    { value: "pending", label: "در انتظار", dot: "bg-amber-500", count: counts.pending },
    { value: "approved", label: "تأیید شده", dot: "bg-emerald-500", count: counts.approved },
    { value: "rejected", label: "رد شده", dot: "bg-rose-500", count: counts.rejected },
  ];

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1">
        <LuSearch
          aria-hidden
          className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="جستجو با نام کاربری، موبایل یا شناسه..."
          className="h-11 w-full rounded-xl border border-border bg-transparent pl-3 pr-10 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
        />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
        <Select
          label="فیلتر وضعیت"
          value={status}
          options={statusOptions}
          onChange={onStatus}
          className="sm:w-44"
        />
        <Select
          label="فیلتر نوع استپ"
          value={type}
          options={TYPE_OPTIONS}
          onChange={onType}
          className="sm:w-44"
        />
      </div>
    </div>
  );
}
