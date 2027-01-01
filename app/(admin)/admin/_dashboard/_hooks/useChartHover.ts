"use client";

import { useRef, useState, type PointerEvent } from "react";

/**
 * اندیس نقطه/ستونی که ماوس یا انگشت روی آن است.
 * point: نزدیک‌ترین نقطه روی خط، bin: ستون زیر نشانگر.
 */
export function useChartHover(count: number, mode: "point" | "bin") {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  function update(event: PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || count < 1) return;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0) return;

    const ratio = Math.min(
      Math.max((event.clientX - rect.left) / rect.width, 0),
      1,
    );

    setIndex(
      mode === "point"
        ? Math.round(ratio * (count - 1))
        : Math.min(Math.floor(ratio * count), count - 1),
    );
  }

  return {
    ref,
    index,
    handlers: {
      onPointerMove: update,
      onPointerDown: update,
      onPointerLeave: () => setIndex(null),
      onPointerCancel: () => setIndex(null),
    },
  };
}
