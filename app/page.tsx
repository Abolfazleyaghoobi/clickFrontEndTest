"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { TbHandClick } from "react-icons/tb";
import Hallway from "@/app/_core/_components/Hallway";

type Phase = "idle" | "entering" | "hallway";

/* ───────── تنظیمات ───────── */
const IMAGE_SRC = "/ClickـUniversityـCampusـEntrance.webp";
const DOOR_X = 50; // موقعیت افقی در (درصد از تصویر)
const DOOR_Y = 58; // موقعیت عمودی در (درصد از تصویر)
const ZOOM_SCALE = 5; // میزان نزدیک شدن به در
const WALK_MS = 2400; // مدت راه رفتن تا در
const PAN_RANGE = 0.025; // بیشترین جابه‌جایی سر (نسبت به عرض صفحه)
const PAN_BASE_SCALE = 1.06; // بزرگ‌نمایی ثابت تا لبه‌های تصویر دیده نشه
const SMOOTHNESS = 7; // هرچی بیشتر، سریع‌تر دنبال می‌کنه

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export default function Page() {
  const panRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const darkRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const target = useRef(0); // -1 تا 1
  const current = useRef(0);
  const phaseRef = useRef<Phase>("idle");
  const walkStart = useRef(0);
  const wakeRef = useRef<() => void>(() => {});

  const [phase, setPhase] = useState<Phase>("idle");
  const [ratio, setRatio] = useState(16 / 9);
  const [loaded, setLoaded] = useState(false);
  const [showButton, setShowButton] = useState(false);

  /* ───── بارگذاری تصویر: اول عکس، بعد دکمه ───── */
  const handleLoad = useCallback(() => {
    const img = imgRef.current;
    if (!img || !img.naturalWidth) return;
    setRatio(img.naturalWidth / img.naturalHeight);
    setLoaded(true);
  }, []);

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth) handleLoad();
  }, [handleLoad]);

  useEffect(() => {
    if (!loaded) return;
    const id = window.setTimeout(() => setShowButton(true), 900);
    return () => window.clearTimeout(id);
  }, [loaded]);

  /* ───── حلقه‌ی انیمیشن بیرون دانشگاه (فقط وقتی لازمه اجرا می‌شه) ───── */
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    let raf = 0;
    let running = false;
    let last = 0;

    const render = (now: number) => {
      if (phaseRef.current === "hallway") {
        running = false;
        return;
      }

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      current.current +=
        (target.current - current.current) * (1 - Math.exp(-dt * SMOOTHNESS));
      const n = current.current;
      const walking = phaseRef.current === "entering";

      const p = walking ? clamp((now - walkStart.current) / WALK_MS) : 0;
      const scale = 1 + Math.pow(easeInOutCubic(p), 2) * (ZOOM_SCALE - 1);

      if (panRef.current) {
        panRef.current.style.transform = `translate3d(${
          n * window.innerWidth * PAN_RANGE
        }px,0,0) scale(${PAN_BASE_SCALE})`;
      }
      if (zoomRef.current) {
        zoomRef.current.style.transform = `scale(${scale})`;
      }
      if (darkRef.current && walking) {
        darkRef.current.style.opacity = String(clamp((p - 0.7) / 0.3));
      }

      /* رسیدن به در: رفتن به راهرو و توقف این حلقه */
      if (walking && p >= 1) {
        phaseRef.current = "hallway";
        setPhase("hallway");
        running = false;
        return;
      }

      const settled =
        Math.abs(target.current - current.current) < 0.0004 && !walking;
      if (settled) {
        current.current = target.current;
        running = false;
        return;
      }
      raf = requestAnimationFrame(render);
    };

    const wake = () => {
      if (running || phaseRef.current === "hallway") return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(render);
    };
    wakeRef.current = wake;

    const onMove = (e: PointerEvent) => {
      if (phaseRef.current !== "idle") return;
      target.current = clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      wake();
    };
    const onLeave = () => {
      if (phaseRef.current !== "idle") return;
      target.current = 0;
      wake();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, []);

  /* روشن شدن آروم راهرو بعد از تاریکی */
  useEffect(() => {
    if (phase !== "hallway") return;
    const dark = darkRef.current;
    if (!dark) return;
    dark.style.opacity = "1";
    dark.style.transition = "opacity 1.4s ease-out";
    const id = requestAnimationFrame(() => {
      dark.style.opacity = "0";
    });
    return () => cancelAnimationFrame(id);
  }, [phase]);

  function enterDoor() {
    if (phaseRef.current !== "idle") return;
    target.current = 0;
    walkStart.current = performance.now();
    phaseRef.current = "entering";
    setPhase("entering");
    wakeRef.current();
  }

  const stageStyle = {
    "--ratio": ratio,
    width: "max(100vw, calc(100dvh * var(--ratio)))",
    height: "max(100dvh, calc(100vw / var(--ratio)))",
  } as CSSProperties;

  return (
    <main className="fixed inset-0 z-50 h-dvh w-screen touch-none select-none overflow-hidden overscroll-none bg-black">
      <style>{`
        @keyframes hs-ring {
          0%   { transform: scale(1);   opacity: .65; }
          100% { transform: scale(2.6); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hs-ring { animation: none !important; opacity: 0 !important; }
        }
      `}</style>

      {/* ═════════ بیرون دانشگاه ═════════ */}
      {phase !== "hallway" && (
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={stageStyle}
        >
          <div
            ref={panRef}
            className="absolute inset-0"
            style={{
              transform: `scale(${PAN_BASE_SCALE})`,
              willChange: "transform",
            }}
          >
            <div
              ref={zoomRef}
              className="absolute inset-0"
              style={{
                transformOrigin: `${DOOR_X}% ${DOOR_Y}%`,
                willChange: "transform",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                src={IMAGE_SRC}
                alt="ورودی دانشگاه"
                decoding="async"
                draggable={false}
                onLoad={handleLoad}
                className="absolute inset-0 h-full w-full object-fill transition-opacity duration-700 ease-out"
                style={{ opacity: loaded ? 1 : 0 }}
              />

              {/* سایه‌ی ملایم برای عمق */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(10,20,40,.10), transparent 30%, transparent 70%, rgba(10,20,40,.18))",
                }}
              />

              {/* دکمه روی در */}
              <div
                className="absolute"
                style={{
                  left: `${DOOR_X}%`,
                  top: `${DOOR_Y}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <button
                  type="button"
                  aria-label="ورود"
                  onClick={enterDoor}
                  disabled={!showButton || phase !== "idle"}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/70 text-white outline-none before:absolute before:-inset-3 before:content-[''] focus-visible:ring-2 focus-visible:ring-white sm:h-10 sm:w-10"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--sky-blue, #38bdf8), var(--blue, #1769ff))",
                    boxShadow:
                      "0 0 0 3px rgba(56,189,248,.25), 0 6px 18px rgba(23,105,255,.55)",
                    opacity: showButton && phase === "idle" ? 1 : 0,
                    transform:
                      showButton && phase === "idle" ? "scale(1)" : "scale(.4)",
                    transition:
                      "opacity .5s ease, transform .5s cubic-bezier(.2,.9,.3,1.3)",
                    pointerEvents:
                      showButton && phase === "idle" ? "auto" : "none",
                    willChange: "transform, opacity",
                  }}
                >
                  <span
                    className="hs-ring pointer-events-none absolute inset-0 rounded-full"
                    style={{
                      border: "2px solid var(--sky-blue, #38bdf8)",
                      animation: "hs-ring 2s ease-out infinite",
                    }}
                  />
                  <span
                    className="hs-ring pointer-events-none absolute inset-0 rounded-full"
                    style={{
                      border: "2px solid var(--blue, #1769ff)",
                      animation: "hs-ring 2s ease-out 1s infinite",
                    }}
                  />
                  <TbHandClick className="relative h-[18px] w-[18px] sm:h-5 sm:w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═════════ راهرو ═════════ */}
      {phase === "hallway" && <Hallway />}

      {/* پرده‌ی تاریکی برای گذار */}
      <div
        ref={darkRef}
        className="pointer-events-none absolute inset-0 bg-black"
        style={{ opacity: 0 }}
      />
    </main>
  );
}
