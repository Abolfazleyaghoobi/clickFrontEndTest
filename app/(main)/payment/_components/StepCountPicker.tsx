import { LuArrowLeft, LuMinus, LuPlus, LuWallet } from "react-icons/lu";
import {
  MAX_STEPS,
  MIN_STEPS,
  PRICE_PER_STEP_TOMAN,
} from "../_constants/steps";
import { formatNumber, getCountError, sanitizeCount } from "../_utils/steps";

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

const QUICK = [5, 10, 20, 30];

export default function StepCountPicker({ value, onChange, onSubmit }: Props) {
  const count = value ? Number(value) : null;
  const error = getCountError(count);
  const showError = value !== "" && error;
  const step = (d: number) =>
    onChange(
      String(
        Math.min(MAX_STEPS, Math.max(MIN_STEPS, (count ?? MIN_STEPS - 1) + d)),
      ),
    );

  const btn =
    "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-white/[0.03] text-xl text-foreground transition hover:border-blue/50 hover:bg-blue/10 active:scale-95";

  return (
    <div className="rounded-3xl border border-border bg-white/[0.015] p-5 sm:p-7">
      <label htmlFor="step-count" className="text-sm font-bold text-foreground">
        تعداد استپ مورد نیاز
      </label>
      <p className="mt-1 text-xs text-muted">
        بین {formatNumber(MIN_STEPS)} تا {formatNumber(MAX_STEPS)} استپ · هر
        استپ {formatNumber(PRICE_PER_STEP_TOMAN)} تومان
      </p>

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          className={btn}
          onClick={() => step(1)}
          aria-label="افزایش"
        >
          <LuPlus />
        </button>
        <input
          id="step-count"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(sanitizeCount(e.target.value))}
          onKeyDown={(e) => e.key === "Enter" && !error && onSubmit()}
          placeholder={String(MIN_STEPS)}
          aria-invalid={!!showError}
          className={`h-14 min-w-0 flex-1 rounded-2xl border bg-transparent text-center text-3xl font-black text-foreground outline-none transition focus:border-blue ${showError ? "border-red-400/60" : "border-border"}`}
        />
        <button
          type="button"
          className={btn}
          onClick={() => step(-1)}
          aria-label="کاهش"
        >
          <LuMinus />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {QUICK.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(String(n))}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${count === n ? "border-blue bg-blue/15 text-blue" : "border-border text-muted hover:text-foreground"}`}
          >
            {formatNumber(n)} استپ
          </button>
        ))}
      </div>
      <p role="alert" className="mt-2 min-h-5 text-center text-xs text-red-400">
        {showError ? error : ""}
      </p>

      <div className="mt-2 flex items-center justify-between rounded-2xl bg-blue/10 px-4 py-4">
        <span className="flex items-center gap-2 text-sm text-muted">
          <LuWallet className="text-blue" /> مبلغ قابل پرداخت
        </span>
        <span className="text-xl font-black text-foreground">
          {count && !error ? formatNumber(count * PRICE_PER_STEP_TOMAN) : "—"}
          <span className="mr-1 text-xs font-medium text-muted">تومان</span>
        </span>
      </div>

      <button
        type="button"
        disabled={!!error}
        onClick={onSubmit}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue py-4 text-sm font-bold text-white transition hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
      >
        ادامه و پرداخت <LuArrowLeft />
      </button>
    </div>
  );
}
