import { LuCheck } from "react-icons/lu";
import type { PurchasePhase } from "../_types/steps";

const ITEMS: { phase: PurchasePhase; label: string }[] = [
  { phase: "select", label: "انتخاب تعداد" },
  { phase: "pay", label: "پرداخت" },
  { phase: "done", label: "ثبت نهایی" },
];

export default function PurchaseStepper({ phase }: { phase: PurchasePhase }) {
  const current = ITEMS.findIndex((i) => i.phase === phase);
  return (
    <ol className="flex items-center" aria-label="مراحل خرید">
      {ITEMS.map((item, i) => {
        const done = i < current || phase === "done";
        const active = i === current && phase !== "done";
        return (
          <li key={item.phase} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${
                done ? "bg-emerald-400 text-black" : active ? "bg-blue text-white ring-4 ring-blue/20" : "border border-border text-muted"}`}>
                {done ? <LuCheck /> : i + 1}
              </span>
              <span className={`text-[11px] font-medium ${active || done ? "text-foreground" : "text-muted"}`}>{item.label}</span>
            </div>
            {i < ITEMS.length - 1 && (
              <span className={`mx-2 mb-5 h-0.5 flex-1 rounded-full ${i < current ? "bg-emerald-400" : "bg-border"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
