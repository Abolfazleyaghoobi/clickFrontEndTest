import { LuCheck } from "react-icons/lu";
import { COLOR_PRESETS, isValidColor } from "../_utils/roles";

export default function ColorPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (color: string) => void;
}) {
  const custom = isValidColor(value) && value.length === 7 ? value : "#1769ff";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {COLOR_PRESETS.map((color) => {
        const active = value.toLowerCase() === color;
        return (
          <button
            key={color}
            type="button"
            onClick={() => onChange(color)}
            aria-label={`رنگ ${color}`}
            aria-pressed={active}
            style={{ backgroundColor: color }}
            className="inline-flex size-9 touch-manipulation items-center justify-center rounded-full text-white shadow-sm ring-offset-2 ring-offset-white transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue dark:ring-offset-[#0b1220]"
          >
            {active && <LuCheck className="size-4" aria-hidden />}
          </button>
        );
      })}

      <label
        className="relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-xs font-semibold text-muted transition hover:text-foreground"
      >
        <input
          type="color"
          value={custom}
          onChange={(e) => onChange(e.target.value)}
          aria-label="انتخاب رنگ دلخواه"
          className="size-5 cursor-pointer appearance-none rounded-full border-0 bg-transparent p-0"
        />
        دلخواه
      </label>
    </div>
  );
}
