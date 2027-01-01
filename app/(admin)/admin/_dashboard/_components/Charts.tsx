"use client";

import { useId, useMemo } from "react";
import { useChartHover } from "../_hooks/useChartHover";
import { formatNumber, fullDay, shortDay, sum } from "../_utils/dashboard";

export interface Point {
  date: string;
  value: number;
}

/** منحنی هموار و یکنوا (بدون پایین‌زدگی زیر صفر) */
function smoothPath(pts: [number, number][]): string {
  const n = pts.length;
  if (n === 0) return "";
  if (n === 1) return `M ${pts[0][0]} ${pts[0][1]}`;

  const dx: number[] = [];
  const s: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0];
    s[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
  }

  const t: number[] = new Array(n).fill(0);
  t[0] = s[0];
  t[n - 1] = s[n - 2];
  for (let i = 1; i < n - 1; i++) {
    t[i] = s[i - 1] * s[i] <= 0 ? 0 : (s[i - 1] + s[i]) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (s[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
    } else {
      const a = t[i] / s[i];
      const b = t[i + 1] / s[i];
      const h = a * a + b * b;
      if (h > 9) {
        const tau = 3 / Math.sqrt(h);
        t[i] = tau * a * s[i];
        t[i + 1] = tau * b * s[i];
      }
    }
  }

  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const x0 = pts[i][0];
    const y0 = pts[i][1];
    const x1 = pts[i + 1][0];
    const y1 = pts[i + 1][1];
    d += ` C ${x0 + dx[i] / 3} ${y0 + (t[i] * dx[i]) / 3}, ${x1 - dx[i] / 3} ${y1 - (t[i + 1] * dx[i]) / 3}, ${x1} ${y1}`;
  }
  return d;
}

function niceMax(max: number): number {
  if (max <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(max));
  const n = max / mag;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return nice * mag;
}

function Tooltip({
  left,
  title,
  value,
}: {
  left: number;
  title: string;
  value: string;
}) {
  return (
    <div
      style={{ left: `clamp(60px, ${left}%, calc(100% - 60px))` }}
      className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border bg-white px-2.5 py-1.5 text-center shadow-lg dark:bg-[#0b1220]"
    >
      <p className="text-[10px] text-muted">{title}</p>
      <p className="text-xs font-black tabular-nums text-foreground">{value}</p>
    </div>
  );
}

function labelIndexes(n: number): number[] {
  if (n <= 1) return [0];
  const last = n - 1;
  return Array.from(
    new Set([0, Math.round(last / 4), Math.round(last / 2), Math.round((3 * last) / 4), last]),
  );
}

/* ------------------------------------------------------------------ */
/* Area chart                                                          */
/* ------------------------------------------------------------------ */

const W = 600;
const H = 200;
const PAD = 12;

export function AreaChart({
  data,
  color,
  label,
  formatValue,
  formatAxis,
}: {
  data: Point[];
  color: string;
  label: string;
  formatValue: (n: number) => string;
  formatAxis: (n: number) => string;
}) {
  const uid = useId().replace(/:/g, "");
  const { ref, index, handlers } = useChartHover(data.length, "point");

  const { max, points, line, area } = useMemo(() => {
    const values = data.map((d) => d.value);
    const max = niceMax(Math.max(...values, 0));
    const n = data.length;

    const points: [number, number][] = values.map((v, i) => [
      n === 1 ? W / 2 : (i / (n - 1)) * W,
      H - (v / max) * (H - PAD),
    ]);

    const line = smoothPath(points);
    const area = line ? `${line} L ${W} ${H} L 0 ${H} Z` : "";
    return { max, points, line, area };
  }, [data]);

  if (data.length === 0) return null;

  const active = index !== null ? points[index] : null;

  return (
    <div>
      <div
        ref={ref}
        dir="ltr"
        {...handlers}
        role="img"
        aria-label={label}
        style={{ touchAction: "pan-y" }}
        className="relative h-48 w-full cursor-crosshair select-none sm:h-56"
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
          aria-hidden
        >
          <defs>
            <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.35" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 1, 2, 3].map((k) => {
            const y = H - (k / 3) * (H - PAD);
            return (
              <line
                key={k}
                x1={0}
                x2={W}
                y1={y}
                y2={y}
                stroke="currentColor"
                strokeOpacity={k === 0 ? 0.22 : 0.09}
                strokeDasharray={k === 0 ? undefined : "4 4"}
                vectorEffect="non-scaling-stroke"
                className="text-foreground"
              />
            );
          })}

          <path d={area} fill={`url(#area-${uid})`} />
          <path
            d={line}
            fill="none"
            stroke={color}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />

          {active && (
            <line
              x1={active[0]}
              x2={active[0]}
              y1={0}
              y2={H}
              stroke={color}
              strokeOpacity={0.45}
              strokeDasharray="3 3"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>

        {[1, 2, 3].map((k) => (
          <span
            key={k}
            style={{ top: `${((H - (k / 3) * (H - PAD)) / H) * 100}%` }}
            className="pointer-events-none absolute left-0 -translate-y-full pl-0.5 text-[10px] tabular-nums text-muted"
          >
            {formatAxis((max * k) / 3)}
          </span>
        ))}

        {active && index !== null && (
          <>
            <span
              style={{
                left: `${(active[0] / W) * 100}%`,
                top: `${(active[1] / H) * 100}%`,
                backgroundColor: color,
              }}
              className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow dark:border-[#0b1220]"
            />
            <Tooltip
              left={(active[0] / W) * 100}
              title={fullDay(data[index].date)}
              value={formatValue(data[index].value)}
            />
          </>
        )}
      </div>

      <div dir="ltr" className="mt-2 flex justify-between text-[10px] text-muted">
        {labelIndexes(data.length).map((i) => (
          <span key={i}>{shortDay(data[i].date)}</span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bar chart                                                           */
/* ------------------------------------------------------------------ */

export function BarChart({
  data,
  color,
  label,
  formatValue,
}: {
  data: Point[];
  color: string;
  label: string;
  formatValue: (n: number) => string;
}) {
  const { ref, index, handlers } = useChartHover(data.length, "bin");
  const max = Math.max(...data.map((d) => d.value), 1);

  if (data.length === 0) return null;

  return (
    <div>
      <div
        ref={ref}
        dir="ltr"
        {...handlers}
        role="img"
        aria-label={label}
        style={{ touchAction: "pan-y" }}
        className="relative h-44 w-full cursor-crosshair select-none sm:h-52"
      >
        {[0, 1, 2].map((k) => (
          <span
            key={k}
            aria-hidden
            style={{ bottom: `${(k / 2) * 100}%` }}
            className={`pointer-events-none absolute inset-x-0 border-t ${
              k === 0
                ? "border-foreground/20"
                : "border-dashed border-foreground/10"
            }`}
          />
        ))}

        <div className="absolute inset-0 flex items-end gap-[2px] sm:gap-1">
          {data.map((d, i) => (
            <div key={d.date} className="flex h-full flex-1 items-end">
              <div
                style={{
                  height: d.value > 0 ? `${Math.max((d.value / max) * 100, 5)}%` : "2px",
                  backgroundColor: d.value > 0 ? color : undefined,
                  opacity: d.value > 0 ? (index === i ? 1 : 0.6) : 1,
                }}
                className={`w-full rounded-t-[3px] transition-opacity duration-150 motion-reduce:transition-none ${
                  d.value > 0 ? "" : "bg-foreground/15"
                }`}
              />
            </div>
          ))}
        </div>

        {index !== null && (
          <Tooltip
            left={((index + 0.5) / data.length) * 100}
            title={fullDay(data[index].date)}
            value={formatValue(data[index].value)}
          />
        )}
      </div>

      <div dir="ltr" className="mt-2 flex justify-between text-[10px] text-muted">
        {labelIndexes(data.length).map((i) => (
          <span key={i}>{shortDay(data[i].date)}</span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Donut                                                               */
/* ------------------------------------------------------------------ */

export interface Segment {
  label: string;
  value: number;
  color: string;
}

export function DonutChart({
  segments,
  centerValue,
  centerLabel,
}: {
  segments: Segment[];
  centerValue: string;
  centerLabel: string;
}) {
  const R = 40;
  const C = 2 * Math.PI * R;
  const total = sum(segments.map((s) => s.value));
  const visible = segments.filter((s) => s.value > 0);
  const gap = visible.length > 1 ? 2.5 : 0;

  let offset = 0;
  const arcs = visible.map((s) => {
    const len = (s.value / total) * C;
    const arc = { ...s, len, offset };
    offset += len;
    return arc;
  });

  return (
    <div className="relative mx-auto size-40 sm:size-44">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <circle
          cx={50}
          cy={50}
          r={R}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.09}
          strokeWidth={10}
          className="text-foreground"
        />
        {total > 0 &&
          arcs.map((a) => (
            <circle
              key={a.label}
              cx={50}
              cy={50}
              r={R}
              fill="none"
              stroke={a.color}
              strokeWidth={10}
              strokeDasharray={`${Math.max(a.len - gap, 0)} ${C}`}
              strokeDashoffset={-a.offset}
            />
          ))}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-black tabular-nums text-foreground sm:text-3xl">
          {centerValue}
        </span>
        <span className="mt-0.5 text-[11px] text-muted">{centerLabel}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sparkline                                                           */
/* ------------------------------------------------------------------ */

export function Sparkline({
  values,
  color,
}: {
  values: number[];
  color: string;
}) {
  const uid = useId().replace(/:/g, "");

  const { line, area } = useMemo(() => {
    const n = values.length;
    if (n < 2) return { line: "", area: "" };

    const max = Math.max(...values, 0);
    const pts: [number, number][] = values.map((v, i) => [
      (i / (n - 1)) * 100,
      max > 0 ? 28 - (v / max) * 24 : 28,
    ]);
    const line = smoothPath(pts);
    return { line, area: `${line} L 100 30 L 0 30 Z` };
  }, [values]);

  if (!line) return null;

  return (
    <svg
      viewBox="0 0 100 30"
      preserveAspectRatio="none"
      className="size-full overflow-visible"
      aria-hidden
    >
      <defs>
        <linearGradient id={`spark-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spark-${uid})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export { formatNumber };
