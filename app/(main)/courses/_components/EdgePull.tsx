"use client";

import { useEffect, useRef, type ReactNode } from "react";

const MAX_PULL = 60; // حداکثر کشش (پیکسل)
const RESISTANCE = 0.35; // کمتر = سفت‌تر

export default function EdgePull({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let startY = 0;
    let pulling = false;
    let wheelOffset = 0;
    let wheelTimer: ReturnType<typeof setTimeout> | undefined;

    const atTop = () => window.scrollY <= 0;
    const atBottom = () =>
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 1;

    const setOffset = (value: number, animate: boolean) => {
      el.style.transition = animate
        ? "transform 500ms cubic-bezier(0.22, 1.5, 0.36, 1)"
        : "none";
      el.style.transform = value ? `translate3d(0, ${value}px, 0)` : "";
    };

    const damp = (delta: number) =>
      Math.sign(delta) * Math.min(MAX_PULL, Math.abs(delta) * RESISTANCE);

    /* موبایل */
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
      pulling = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      const dy = e.touches[0].clientY - startY;
      const shouldPull = (dy > 0 && atTop()) || (dy < 0 && atBottom());

      if (!shouldPull && !pulling) return;

      pulling = true;
      if (e.cancelable) e.preventDefault();
      setOffset(damp(dy), false);
    };

    const onTouchEnd = () => {
      if (!pulling) return;
      pulling = false;
      setOffset(0, true);
    };

    /* دسکتاپ */
    const onWheel = (e: WheelEvent) => {
      const dy = -e.deltaY;
      const shouldPull = (dy > 0 && atTop()) || (dy < 0 && atBottom());

      if (!shouldPull && wheelOffset === 0) return;

      e.preventDefault();
      wheelOffset = Math.max(
        -MAX_PULL,
        Math.min(MAX_PULL, wheelOffset + dy * 0.2),
      );
      setOffset(wheelOffset, false);

      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        wheelOffset = 0;
        setOffset(0, true);
      }, 120);
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);
    window.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      clearTimeout(wheelTimer);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <div ref={ref} className="will-change-transform">
      {children}
    </div>
  );
}
