"use client";

import { useEffect, useState } from "react";

export default function Loading() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        return prev + Math.floor(Math.random() * 4) + 1;
      });
    }, 80);

    return () => clearInterval(interval);
  }, []);

  return (
    <main className="fixed inset-0 z-[99999] flex items-center justify-center overflow-hidden bg-[#05070b]">
      {/* Background Glow */}
      <div className="absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue/10 blur-[120px]" />

        <div className="absolute -left-32 top-1/4 h-64 w-64 rounded-full bg-sky/10 blur-[100px]" />

        <div className="absolute -right-32 bottom-1/4 h-64 w-64 rounded-full bg-blue/10 blur-[100px]" />
      </div>

      {/* Decorative Grid */}
      <div
        className="
          absolute inset-0 opacity-[0.035]
          bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)]
          bg-[size:60px_60px]
        "
      />

      {/* Main */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Logo Orb */}
        <div className="relative flex h-40 w-40 items-center justify-center">
          {/* Outer rotating ring */}
          <div
            className="
              absolute inset-0 rounded-full
              border border-white/5
              border-t-blue
              border-r-sky/70
              animate-[spin_2.5s_linear_infinite]
            "
          />

          {/* Second ring */}
          <div
            className="
              absolute inset-3 rounded-full
              border border-blue/10
              border-b-blue/70
              animate-[spin_3.5s_linear_infinite_reverse]
            "
          />

          {/* Glow */}
          <div
            className="
              absolute h-24 w-24
              rounded-full
              bg-blue/20
              blur-2xl
              animate-pulse
            "
          />

          {/* Center */}
          <div
            className="
              relative
              flex h-24 w-24
              items-center justify-center
              rounded-[2rem]
              border border-white/10
              bg-white/[0.04]
              backdrop-blur-xl
              shadow-[0_0_60px_rgba(37,99,235,0.18)]
            "
          >
            <span
              className="
                font-mono
                text-2xl
                font-bold
                tracking-tight
                text-white
                drop-shadow-[0_0_15px_rgba(56,189,248,0.4)]
              "
            >
              &lt;/&gt;
            </span>
          </div>
        </div>

        {/* Brand */}
        <div className="mt-8 text-center">
          <h1
            className="
              text-2xl
              font-bold
              tracking-tight
              text-white
              animate-[fadeIn_0.8s_ease-out]
            "
          >
            Click <span className="text-sky">University</span>
          </h1>
        </div>

        {/* Progress */}
        <div className="mt-8 w-52">
          <div className="relative h-[2px] overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="
                absolute inset-y-0 left-0
                rounded-full
                bg-gradient-to-r from-blue via-sky to-blue
                shadow-[0_0_12px_rgba(56,189,248,0.7)]
                transition-all duration-150
              "
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.25em] text-white/50">
              Loading
            </span>

            <span className="font-mono text-[10px] text-white/55">
              {Math.min(progress, 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Text */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <p className="whitespace-nowrap text-[10px] tracking-[0.3em] text-white/20">
          LEARN • BUILD • CREATE
        </p>
      </div>

      {/* Corner Decorations */}
      <div className="absolute left-6 top-6 h-8 w-8 border-l border-t border-white/10" />
      <div className="absolute right-6 top-6 h-8 w-8 border-r border-t border-white/10" />
      <div className="absolute bottom-6 left-6 h-8 w-8 border-b border-l border-white/10" />
      <div className="absolute bottom-6 right-6 h-8 w-8 border-b border-r border-white/10" />
    </main>
  );
}
