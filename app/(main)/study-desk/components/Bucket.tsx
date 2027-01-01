"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

type Chip = {
  id: number;
  title: string;
  description: string;
  icon: LucideIcon;
};

const INITIAL_CHIPS: Chip[] = [
  {
    id: 1,
    title: "آماده یادگیری",
    description: "قدم بعدی رو شروع کن",
    icon: ShieldCheck,
  },
  {
    id: 2,
    title: "تمرین کن",
    description: "مهارتت رو تقویت کن",
    icon: Zap,
  },
  {
    id: 3,
    title: "پیشرفتت رو ببین",
    description: "مسیر یادگیریت رو دنبال کن",
    icon: Users,
  },
  {
    id: 4,
    title: "ادامه بده",
    description: "هر روز یک قدم جلوتر",
    icon: Sparkles,
  },
];

export default function Bucket() {
  const [items, setItems] = useState<Chip[]>(INITIAL_CHIPS);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setItems((current) => {
        const [first, ...rest] = current;
        return [...rest, first];
      });
    }, 2000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  const activeChip = items[0];
  const ActiveIcon = activeChip.icon;

  return (
    <div className="relative flex h-fit w-full items-center justify-center">
      <div className="relative isolate aspect-[655/352] w-full max-w-[655px]">
        {/* Ambient glow */}
        <div className="pointer-events-none absolute left-1/2 top-[10%] h-32 w-[70%] -translate-x-1/2 rounded-full bg-cyan-400/5 blur-3xl" />

        {/* Left upper glass piece */}
        <div
          className="pointer-events-none absolute left-[7%] top-[4%] h-[17%] w-[17%] rotate-[28deg] rounded-[18px] border border-white/10 bg-white/7 shadow-[0_18px_35px_rgba(0,0,0,0.12)] backdrop-blur-xl"
          style={{
            clipPath: "polygon(0 35%, 58% 0, 100% 28%, 80% 100%, 20% 82%)",
          }}
        />

        {/* Right upper glass piece */}
        <div
          className="pointer-events-none absolute right-[7%] top-[4%] h-[17%] w-[17%] -rotate-[28deg] rounded-[18px] border border-white/10 bg-white/7 shadow-[0_18px_35px_rgba(0,0,0,0.12)] backdrop-blur-xl"
          style={{
            clipPath: "polygon(0 28%, 42% 0, 100% 35%, 80% 82%, 20% 100%)",
          }}
        />

        {/* Back / top glass rim */}
        <div className="absolute left-1/2 top-[12%] z-10 h-[16%] w-[63%] -translate-x-1/2">
          <div
            className="absolute inset-0 border border-white/10 bg-white/10 shadow-[0_20px_45px_rgba(0,0,0,0.16)] backdrop-blur-xl"
            style={{
              clipPath: "polygon(13% 0, 87% 0, 100% 100%, 0 100%)",
              borderRadius: "20px",
            }}
          />

          <div
            className="absolute inset-x-[12%] bottom-0 h-[42%] bg-gradient-to-b from-white/8 to-white/3"
            style={{
              clipPath: "polygon(8% 0, 92% 0, 100% 100%, 0 100%)",
            }}
          />
        </div>

        {/* Opening */}
        <div
          className="absolute left-1/2 top-[18%] z-20 h-[9%] w-[57%] -translate-x-1/2 bg-[#070b11]/90 shadow-[inset_0_3px_12px_rgba(0,0,0,0.45)]"
          style={{
            clipPath: "polygon(12% 0, 88% 0, 100% 100%, 0 100%)",
            borderRadius: "14px",
          }}
        />

        {/* Animated chip */}
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          <div className="relative h-full w-full">
            <AnimatePresence mode="popLayout">
              <motion.div
                key={activeChip.id}
                initial={{
                  y: -90,
                  opacity: 0,
                  scale: 0.8,
                }}
                animate={{
                  y: 0,
                  opacity: 1,
                  scale: 1.12,
                }}
                exit={{
                  y: 120,
                  opacity: 0,
                  scale: 0.78,
                }}
                transition={{
                  duration: 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute left-1/2 top-[12%] w-[220px] -translate-x-1/2 sm:w-[240px]"
              >
                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#10151d]/95 p-2 shadow-[0_18px_45px_rgba(0,0,0,0.3)] backdrop-blur-xl">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/8 bg-white/6 text-cyan-300">
                    <ActiveIcon className="size-5" />
                  </div>

                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-xs font-semibold leading-none text-white/95 sm:text-sm">
                      {activeChip.title}
                    </span>

                    <span className="truncate text-[10px] text-white/50 sm:text-xs">
                      {activeChip.description}
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Bucket body */}
        <div
          className="absolute bottom-0 left-1/2 z-20 h-[77%] w-[63%] -translate-x-1/2 overflow-hidden border border-white/10 bg-[#0c1118] shadow-[0_30px_80px_rgba(0,0,0,0.3)]"
          style={{
            clipPath: "polygon(0 8%, 100% 8%, 92% 100%, 8% 100%)",
            borderRadius: "22px",
          }}
        >
          {/* Glass body */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/6 via-white/3 to-transparent" />

          {/* Inner light */}
          <div className="absolute left-1/2 top-0 h-[45%] w-[75%] -translate-x-1/2 rounded-full bg-cyan-300/3 blur-3xl" />

          {/* Vertical reflections */}
          <div className="absolute left-[9%] top-[12%] h-[78%] w-px bg-white/8" />
          <div className="absolute right-[9%] top-[12%] h-[78%] w-px bg-white/5" />

          {/* Bottom darkness */}
          <div className="absolute inset-x-[10%] bottom-[-5%] h-24 rounded-full bg-black/25 blur-2xl" />

          {/* Front shine */}
          <div className="absolute bottom-[10%] left-1/2 h-20 w-[65%] -translate-x-1/2 rounded-full bg-white/2 blur-2xl" />
        </div>

        {/* Front upper rim */}
        <div
          className="absolute left-1/2 top-[28%] z-40 h-[13%] w-[66%] -translate-x-1/2 border border-white/10 bg-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.18)] backdrop-blur-xl"
          style={{
            clipPath: "polygon(0 0, 100% 0, 91% 100%, 9% 100%)",
            borderRadius: "18px",
          }}
        >
          <div className="absolute inset-x-[9%] top-0 h-px bg-white/25" />

          <div className="absolute inset-x-[14%] bottom-1 h-px bg-white/8" />
        </div>

        {/* Front glass overlay */}
        <div
          className="pointer-events-none absolute bottom-[1%] left-1/2 z-50 h-[35%] w-[55%] -translate-x-1/2 bg-gradient-to-b from-transparent via-white/2 to-transparent opacity-70"
          style={{
            clipPath: "polygon(8% 0, 92% 0, 84% 100%, 16% 100%)",
          }}
        />

        {/* Tiny reflections */}
        <div className="absolute bottom-[9%] left-[28%] z-50 size-1 rounded-full bg-cyan-300/40 shadow-[0_0_12px_rgba(103,232,249,0.35)]" />

        <div className="absolute bottom-[12%] right-[28%] z-50 size-1 rounded-full bg-white/20" />
      </div>

      <style jsx>{`
        @media (prefers-reduced-motion: reduce) {
          .bucket-chip {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}
