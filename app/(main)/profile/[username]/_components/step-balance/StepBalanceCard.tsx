import Link from "next/link";
import { LuPlus } from "react-icons/lu";

interface StepBalanceCardProps {
  green: number;
  purple: number;
}

const nf = new Intl.NumberFormat("fa-IR");

type Tone = {
  label: string;
  card: string;
  glow: string;
  text: string;
  body: string;
  top: string;
  bottom: string;
  shadow: string;
};

const TONES: Record<"green" | "purple", Tone> = {
  green: {
    label: "استپ سبز",
    card: "border-emerald-400/25 bg-gradient-to-br from-emerald-400/[0.14] via-emerald-400/[0.04] to-transparent hover:border-emerald-400/50",
    glow: "bg-emerald-400/25",
    text: "text-emerald-300",
    body: "from-emerald-300 via-emerald-500 to-emerald-700",
    top: "from-white/70 to-emerald-200/10",
    bottom: "from-emerald-950/60 to-transparent",
    shadow: "bg-emerald-400/50",
  },
  purple: {
    label: "استپ بنفش",
    card: "border-violet-400/25 bg-gradient-to-br from-violet-400/[0.16] via-violet-400/[0.04] to-transparent hover:border-violet-400/50",
    glow: "bg-violet-400/25",
    text: "text-violet-300",
    body: "from-violet-300 via-violet-500 to-violet-700",
    top: "from-white/70 to-violet-200/10",
    bottom: "from-violet-950/60 to-transparent",
    shadow: "bg-violet-400/50",
  },
};

/* لوزی سه‌بعدی با CSS خالص */
function Gem({ tone }: { tone: Tone }) {
  return (
    <div
      aria-hidden
      className="relative flex size-14 shrink-0 items-center justify-center sm:size-16"
    >
      {/* درخشش پشت */}
      <span
        className={`absolute inset-1 rounded-full blur-xl ${tone.glow} transition-opacity duration-300 group-hover:opacity-100`}
      />

      {/* سایهٔ زیر لوزی */}
      <span
        className={`absolute bottom-0 h-1.5 w-8 rounded-full blur-[5px] ${tone.shadow} transition-transform duration-300 group-hover:scale-75 motion-reduce:transition-none`}
      />

      {/* خود لوزی */}
      <div className="relative -translate-y-0.5 transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:rotate-[8deg] motion-reduce:transition-none motion-reduce:group-hover:transform-none">
        <div className="relative size-9 rotate-45 overflow-hidden rounded-[7px] shadow-[0_6px_16px_rgba(0,0,0,0.45)] sm:size-10">
          {/* بدنه */}
          <span className={`absolute inset-0 bg-gradient-to-br ${tone.body}`} />
          {/* رویهٔ روشن (نیمهٔ بالا) */}
          <span
            className={`absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b ${tone.top}`}
          />
          {/* نیم‌سایهٔ پایین */}
          <span
            className={`absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t ${tone.bottom}`}
          />
          {/* خط وسط برای حالت وجه‌دار */}
          <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/25" />
          <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-black/20" />
          {/* لبهٔ براق */}
          <span className="absolute inset-0 rounded-[7px] ring-1 ring-inset ring-white/40" />
        </div>

        {/* جرقه */}
        <span className="absolute -right-1 -top-1 size-1.5 rounded-full bg-white shadow-[0_0_8px_2px_rgba(255,255,255,0.9)] motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

function BalanceTile({ tone, value }: { tone: Tone; value: number }) {
  return (
    <div
      className={`group relative flex min-w-0 items-center gap-2.5 overflow-hidden rounded-2xl border p-3 transition-colors duration-300 sm:gap-3.5 sm:p-4 ${tone.card}`}
    >
      <Gem tone={tone} />

      <div className="min-w-0">
        <p className={`truncate text-[11px] font-bold sm:text-xs ${tone.text}`}>
          {tone.label}
        </p>
        <p className="mt-1 break-all text-2xl font-black leading-none tabular-nums text-white sm:text-3xl">
          {nf.format(value)}
        </p>
      </div>
    </div>
  );
}

export default function StepBalanceCard({
  green,
  purple,
}: StepBalanceCardProps) {
  return (
    <section
      dir="rtl"
      aria-label="موجودی استپ"
      className="relative overflow-hidden rounded-3xl border border-[#16305e] bg-gradient-to-br from-[#0a1d3f] via-[#071733] to-[#041126] p-3.5 shadow-[0_10px_40px_rgba(0,0,0,0.35)] sm:p-5"
    >
      {/* درخشش تزئینی */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-[#1769ff]/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-16 -left-10 size-44 rounded-full bg-violet-500/10 blur-3xl"
      />

      <div className="relative flex items-center justify-between gap-3">
        <span className="text-[11px] font-semibold text-[#8ba0c2] sm:text-xs">
          موجودی استپ :
        </span>

        <Link
          href="/payment"
          className="group/btn inline-flex h-10 shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#3b82ff] to-[#1769ff] px-4 text-xs font-bold text-white shadow-[0_6px_18px_rgba(23,105,255,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(23,105,255,0.55)] active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]/60 motion-reduce:transition-none"
        >
          <LuPlus
            aria-hidden
            className="size-4 transition-transform duration-300 group-hover/btn:rotate-90 motion-reduce:transition-none"
          />
          خرید استپ
        </Link>
      </div>

      <div className="relative mt-3.5 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-3">
        <BalanceTile tone={TONES.green} value={green} />
        <BalanceTile tone={TONES.purple} value={purple} />
      </div>
    </section>
  );
}
