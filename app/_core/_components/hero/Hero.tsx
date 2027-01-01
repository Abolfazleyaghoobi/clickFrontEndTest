"use client";

import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { useEffect, useRef } from "react";

export default function Hero() {
  const leftShadowRef = useRef<HTMLDivElement>(null);
  const rightShadowRef = useRef<HTMLDivElement>(null);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const updateShadows = () => {
      const progress = Math.min(window.scrollY / 500, 1);
      const opacity = progress * 0.9;

      // مستقیم روی DOM، بدون setState و بدون re-render کل کامپوننت
      if (leftShadowRef.current) {
        leftShadowRef.current.style.opacity = String(opacity);
      }
      if (rightShadowRef.current) {
        rightShadowRef.current.style.opacity = String(opacity);
      }

      rafId.current = null;
    };

    const handleScroll = () => {
      // throttle با rAF: حداکثر یه بار به ازای هر فریم اجرا می‌شه
      if (rafId.current === null) {
        rafId.current = requestAnimationFrame(updateShadows);
      }
    };

    // مقدار اولیه (برای حالتی که صفحه با اسکرول قبلی لود بشه)
    updateShadows();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
      }
    };
  }, []);

  return (
    <section className="relative h-screen w-full overflow-hidden bg-[#08090b]">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/main-image.jpg"
          alt="Click University Hero"
          fill
          className="object-cover"
          priority
          quality={90}
        />

        <div className="absolute inset-0 bg-black/45" />

        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-[#08090b]" />

        <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-blue/[0.08] to-transparent" />

        <div className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-sky/[0.06] to-transparent" />
      </div>

      {/* Side Shadows */}
      <div
        ref={leftShadowRef}
        className="
          absolute
          inset-y-0
          left-0
          w-[20vw]
          max-w-[280px]
          z-10
          pointer-events-none
          bg-gradient-to-r
          from-black
          via-black/70
          to-transparent
          transition-opacity
          duration-300
        "
        style={{ opacity: 0 }}
      />

      <div
        ref={rightShadowRef}
        className="
          absolute
          inset-y-0
          right-0
          w-[20vw]
          max-w-[280px]
          z-10
          pointer-events-none
          bg-gradient-to-l
          from-black
          via-black/70
          to-transparent
          transition-opacity
          duration-300
        "
        style={{ opacity: 0 }}
      />

      {/* Content */}
      <div className="relative z-20 h-full flex items-center justify-center text-center px-6">
        <div className="max-w-4xl space-y-6">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-tight tracking-tight">
            به{" "}
            <span className="text-sky drop-shadow-[0_0_25px_rgba(56,189,248,0.25)]">
              Click University
            </span>{" "}
            خوش آمدید
          </h1>

          <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto leading-relaxed">
            مسیر یادگیری خود را با بهترین دوره‌های آموزشی شروع کنید. از مبتدی تا
            حرفه‌ای، ما همراه شما هستیم.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              className="
                px-8 py-4
                bg-blue
                text-white
                font-semibold
                rounded-xl
                shadow-[0_10px_30px_rgba(37,99,235,0.25)]
                hover:bg-blue/90
                hover:shadow-[0_15px_40px_rgba(37,99,235,0.35)]
                hover:-translate-y-0.5
                transition-all duration-300
              "
            >
              شروع یادگیری
            </button>

            <button
              className="
                px-8 py-4
                bg-white/[0.07]
                backdrop-blur-xl
                text-white
                font-semibold
                rounded-xl
                border border-white/15
                hover:bg-white/[0.12]
                hover:border-white/25
                transition-all duration-300
              "
            >
              مشاهده دوره‌ها
            </button>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div
        className="
          absolute
          left-1/2
          bottom-16
          -translate-x-1/2
          z-[999]
          flex
          flex-col
          items-center
          gap-2
          text-white/70
          animate-bounce
          pointer-events-none
        "
      >
        <ArrowDown
          size={22}
          strokeWidth={2}
          className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
        />
      </div>

      {/* Wave */}
      <div className="absolute bottom-[-1px] left-0 w-full z-20 pointer-events-none">
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="w-full h-[100px] md:h-[140px]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="
              M0,80
              C180,150 300,150 480,85
              C650,25 790,20 960,80
              C1140,145 1270,150 1440,70
              L1440,160
              L0,160
              Z
            "
            fill="#08090b"
          />
        </svg>
      </div>
    </section>
  );
}
