"use client";

import Link from "next/link";
import { Fragment } from "react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { CSSProperties, ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  FaAngleDown,
  FaAngleLeft,
  FaAngleUp,
  FaArrowLeft,
  FaBook,
  FaBookOpen,
  FaBell,
  FaBullhorn,
  FaCrown,
  FaHeadset,
  FaGraduationCap,
  FaMedal,
  FaRocket,
  FaRoute,
  FaSeedling,
  FaTrophy,
  FaUser,
  FaUsers,
  FaXmark,
} from "react-icons/fa6";
import { TbChevronsDown, TbHandClick } from "react-icons/tb";

/* ═════════════ تنظیمات (واحدها پیکسل دنیای سه‌بعدی) ═════════════ */
const N = 8; // خوش‌آمدگویی + شش دیوار اختصاصی + آسانسور
const STEP = 360 / N;
const R = 900; // فاصله‌ی دوربین تا هر دیوار
const HH = 620; // ارتفاع دیوار
const WW = Math.round(2 * R * Math.tan(Math.PI / N)) + 2; // عرض دیوار
const HOLE = 60;
const YAW_MAX = 4;
const WHEEL_UNIT = 600;
const SNAP_DELAY = 170;
const VIS_ANGLE = 85;
const PILLAR = 56;

const BLUE = "var(--blue, #1769ff)";
const SKY = "var(--sky-blue, #38bdf8)";

const BOOK_EVENT = "hallway:open-book";

const P3D: CSSProperties = { transformStyle: "preserve-3d" };
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;
/* x از سمت راست دیوار (با احتساب ستون) */
const rx = (x: number, w: number) => WW - PILLAR - x - w;

/* ═════════════ بافت‌ها (فقط گرادیان CSS) ═════════════ */
const WALL_BG = [
  "radial-gradient(ellipse 50% 40% at 50% 0%, rgba(255,236,190,.20), transparent 72%)",
  "linear-gradient(180deg, rgba(56,189,248,0) 3%, rgba(56,189,248,.22) 6%, rgba(56,189,248,0) 13%)",
  "linear-gradient(180deg, transparent 5.6%, rgba(125,211,252,.95) 5.6% 6.3%, transparent 6.3%)",
  "repeating-linear-gradient(90deg, transparent 0 174px, rgba(255,255,255,.06) 174px 176px) 0 100% / 100% 27% no-repeat",
  "linear-gradient(180deg, rgba(23,105,255,.24), rgba(23,105,255,.08)) 0 100% / 100% 27% no-repeat",
  "linear-gradient(180deg, transparent 72.6%, rgba(255,255,255,.18) 72.6% 73.3%, transparent 73.3%)",
  "linear-gradient(180deg, transparent 96.5%, rgba(255,255,255,.14) 96.5%)",
  "linear-gradient(180deg, #121e36, #0b1424 60%, #0a1120)",
].join(",");

const FLOOR_C = `50% calc(100% + ${HOLE}px)`;
const FLOOR_BG = [
  `radial-gradient(circle at ${FLOOR_C}, rgba(255,240,200,.30) 0, transparent 430px)`,
  `radial-gradient(circle at ${FLOOR_C}, rgba(23,105,255,.20) 0 330px, rgba(125,211,252,.75) 330px 335px, transparent 335px)`,
  `radial-gradient(circle at ${FLOOR_C}, transparent 0 640px, rgba(125,211,252,.35) 640px 643px, transparent 643px)`,
  `repeating-radial-gradient(circle at ${FLOOR_C}, transparent 0 79px, rgba(255,255,255,.045) 79px 80px)`,
  `radial-gradient(circle at ${FLOOR_C}, transparent 600px, rgba(0,0,0,.5) 1040px)`,
  "linear-gradient(180deg, #0c1322, #0a101c)",
].join(",");

const CEIL_C = `50% -${HOLE}px`;
const CEIL_BG = [
  `radial-gradient(circle at ${CEIL_C}, rgba(255,240,200,.38) 0 150px, transparent 330px)`,
  `radial-gradient(circle at ${CEIL_C}, transparent 0 560px, rgba(190,230,255,.95) 560px 566px, rgba(56,189,248,.25) 566px 640px, transparent 640px)`,
  `radial-gradient(circle at ${CEIL_C}, transparent 0 300px, rgba(125,211,252,.4) 300px 303px, transparent 303px)`,
  `radial-gradient(circle at ${CEIL_C}, transparent 700px, rgba(0,0,0,.45) 1040px)`,
  "linear-gradient(180deg, #080d18, #060a13)",
].join(",");

const METAL = "linear-gradient(145deg,#d5deec,#6f7e99 30%,#2a3550 62%,#8f9cb4)";

/* ═════════════ ابزارهای سه‌بعدی ═════════════ */
type BoxProps = {
  w: number;
  h: number;
  d: number;
  front: string;
  side: string;
  top: string;
  children?: ReactNode;
};

function Box3D({ w, h, d, front, side, top, children }: BoxProps) {
  const face: CSSProperties = {
    position: "absolute",
    backfaceVisibility: "hidden",
  };
  return (
    <div
      style={{
        ...P3D,
        position: "relative",
        width: w,
        height: h,
        transform: `translateZ(${d / 2}px)`,
      }}
    >
      <div
        style={{
          ...face,
          inset: 0,
          background: front,
          transform: `translateZ(${d / 2}px)`,
        }}
      >
        {children}
      </div>
      <div
        style={{
          ...face,
          width: d,
          height: h,
          left: w - d / 2,
          top: 0,
          background: side,
          transform: "rotateY(90deg)",
        }}
      />
      <div
        style={{
          ...face,
          width: d,
          height: h,
          left: -d / 2,
          top: 0,
          background: side,
          transform: "rotateY(-90deg)",
        }}
      />
      <div
        style={{
          ...face,
          width: w,
          height: d,
          left: 0,
          top: -d / 2,
          background: top,
          transform: "rotateX(90deg)",
        }}
      />
    </div>
  );
}

/* جای‌گذاری روی دیوار (x و y از گوشه‌ی بالا-چپ دیوار) */
function At({
  x,
  y,
  w,
  h,
  z = 0,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  z?: number;
  children: ReactNode;
}) {
  return (
    <div
      className="absolute"
      style={{
        ...P3D,
        left: x,
        top: y,
        width: w,
        height: h,
        transform: z ? `translateZ(${z}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
}

/* آیکون کوچک «کلیک کن» با حلقه‌ی پالسی */
function Hint({
  left,
  top,
  z = 60,
  hidden,
}: {
  left: number;
  top: number;
  z?: number;
  hidden?: boolean;
}) {
  if (hidden) return null;
  return (
    <span
      className="pointer-events-none absolute grid h-8 w-8 place-items-center rounded-full text-white"
      style={{
        left,
        top,
        transform: `translateZ(${z}px)`,
        background: `linear-gradient(135deg, ${SKY}, ${BLUE})`,
        boxShadow:
          "0 4px 16px rgba(23,105,255,.65), 0 0 0 2px rgba(255,255,255,.55)",
      }}
    >
      <span
        className="hw-ring absolute inset-0 rounded-full"
        style={{
          border: `2px solid ${SKY}`,
          animation: "hw-ring 2s ease-out infinite",
        }}
      />
      <TbHandClick className="relative h-4 w-4" />
    </span>
  );
}

/* چراغ سقفی بالای تابلوها */
function PanelLight() {
  return (
    <>
      <span
        className="absolute rounded-full bg-white"
        style={{
          left: "16%",
          right: "16%",
          top: -24,
          height: 7,
          boxShadow: "0 0 28px 8px rgba(255,236,190,.6)",
        }}
      />
      <span
        className="pointer-events-none absolute"
        style={{
          left: "6%",
          right: "6%",
          top: -17,
          height: 130,
          background:
            "linear-gradient(180deg, rgba(255,240,200,.22), transparent)",
          clipPath: "polygon(10% 0, 90% 0, 100% 100%, 0 100%)",
        }}
      />
    </>
  );
}

/* قاب فلزی با صفحه‌ی شیشه‌ای (برای لیدربورد و تبلیغ) */
function Bezel({
  bg,
  decor,
  children,
}: {
  bg: string;
  decor?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <PanelLight />
      <div
        className="absolute inset-0 rounded-[26px]"
        style={{
          background: `repeating-linear-gradient(105deg, rgba(255,255,255,.075) 0 1px, transparent 1px 4px), ${METAL}`,
          boxShadow:
            "0 28px 60px rgba(0,0,0,.58), 0 0 80px rgba(56,189,248,.18), inset 0 1px 2px rgba(255,255,255,.72), inset 0 -5px 12px rgba(7,13,25,.65)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-[4px] rounded-[22px] border border-white/35"
        style={{
          transform: "translateZ(2px)",
          boxShadow:
            "inset 0 1px 2px rgba(255,255,255,.38), 0 1px 3px rgba(0,0,0,.35)",
        }}
      />
      <div
        className="absolute inset-[9px] overflow-hidden rounded-[18px]"
        style={{
          background: bg,
          transform: "translateZ(1px)",
          boxShadow:
            "inset 0 0 0 1px rgba(255,255,255,.14), inset 0 0 60px rgba(0,0,0,.35)",
        }}
      >
        {decor}
        <span
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(115deg, rgba(255,255,255,.13), transparent 30%, transparent 70%, rgba(255,255,255,.05))",
          }}
        />
      </div>
      {children}
    </>
  );
}

/* ═════════════ دیوار ۱: خوش‌آمدگویی ═════════════ */
function Welcome() {
  return (
    <>
      <PanelLight />
      <div
        className="absolute inset-0 rounded-[28px] border border-white/20"
        style={{
          background:
            "linear-gradient(160deg, rgba(23,105,255,.32), rgba(8,16,34,.94) 62%)",
          boxShadow:
            "0 0 90px rgba(56,189,248,.26), inset 0 0 60px rgba(255,255,255,.05)",
        }}
      />
      <span
        className="pointer-events-none absolute inset-x-10 top-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${SKY}, transparent)`,
        }}
      />
      <span
        className="pointer-events-none absolute inset-x-10 bottom-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${BLUE}, transparent)`,
        }}
      />
      <div
        className="absolute inset-0 flex flex-col items-center justify-center gap-3.5 text-center"
        style={{ ...P3D, transform: "translateZ(26px)" }}
      >
        <span
          className="grid h-[68px] w-[68px] place-items-center rounded-full"
          style={{
            transform: "translateZ(24px)",
            background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,.4), transparent 60%), linear-gradient(135deg, ${SKY}, ${BLUE})`,
            boxShadow:
              "0 0 40px rgba(56,189,248,.55), 0 0 0 8px rgba(255,255,255,.07)",
          }}
        >
          <FaGraduationCap className="h-8 w-8 text-white" />
        </span>
        <p dir="rtl" className="text-[21px] font-bold text-white/90">
          به دانشگاه کلیک
        </p>
        <h2
          dir="rtl"
          className="bg-clip-text text-[46px] font-black leading-[1.15] text-transparent"
          style={{
            backgroundImage: `linear-gradient(90deg, #ffffff, ${SKY} 55%, ${BLUE})`,
          }}
        >
          خوش آمدید
        </h2>
        <span
          className="h-1 w-24 rounded-full"
          style={{ background: `linear-gradient(90deg, ${SKY}, ${BLUE})` }}
        />
      </div>
    </>
  );
}

/* ═════════════ دیوار ۲: لیدربورد ═════════════ */
const PODIUM = [
  {
    rank: 2,
    h: 88,
    ring: "#cbd5e1",
    front: "linear-gradient(180deg,#eef3fa,#9fb0c8)",
    side: "linear-gradient(180deg,#70829c,#4a586d)",
    top: "linear-gradient(90deg,#f8fafc,#dbe4f0)",
  },
  {
    rank: 1,
    h: 124,
    ring: "#fcd34d",
    front: "linear-gradient(180deg,#ffe08a,#e0a21a)",
    side: "linear-gradient(180deg,#b9800f,#7a5207)",
    top: "linear-gradient(90deg,#fff3c2,#ffd465)",
  },
  {
    rank: 3,
    h: 64,
    ring: "#fdba74",
    front: "linear-gradient(180deg,#f2b992,#b86a35)",
    side: "linear-gradient(180deg,#8a4b22,#5a2f12)",
    top: "linear-gradient(90deg,#f9d6b8,#f1b184)",
  },
];

const ROWS = [
  { r: 4, w: 64 },
  { r: 5, w: 50 },
  { r: 6, w: 38 },
];

function Leaderboard3D() {
  return (
    <Bezel bg="linear-gradient(170deg,#10265a,#0a1732 55%,#070f22)">
      <div
        className="absolute inset-0"
        style={{
          ...P3D,
          transform: "scale(.86)",
          transformOrigin: "center center",
        }}
      >
        {/* عنوان */}
        <div
          dir="rtl"
          className="absolute inset-x-0 top-[26px] flex items-center justify-center gap-2.5"
          style={{ transform: "translateZ(14px)" }}
        >
          <FaTrophy className="h-5 w-5 text-amber-300" />
          <span className="text-[19px] font-extrabold text-white">
            لیدربورد
          </span>
        </div>

        {/* سکوی برندگان */}
        <div
          dir="ltr"
          className="absolute inset-x-0 flex items-end justify-center gap-2"
          style={{
            ...P3D,
            top: 68,
            height: 208,
            transform: "translateZ(20px)",
          }}
        >
          {PODIUM.map(({ rank, h, ring, front, side, top }) => (
            <div
              key={rank}
              className="flex flex-col items-center gap-2"
              style={P3D}
            >
              <div
                className="relative"
                style={{ ...P3D, transform: "translateZ(22px)" }}
              >
                {rank === 1 && (
                  <FaCrown className="absolute -top-[17px] left-1/2 h-4 w-4 -translate-x-1/2 text-amber-300" />
                )}
                <span
                  className="grid h-11 w-11 place-items-center rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 25%, rgba(255,255,255,.35), rgba(255,255,255,.06))",
                    boxShadow: `0 0 0 2px ${ring}, 0 0 22px ${ring}66`,
                  }}
                >
                  <FaUser className="h-4 w-4" style={{ color: ring }} />
                </span>
              </div>
              <Box3D w={84} h={h} d={54} front={front} side={side} top={top}>
                <span className="flex h-full w-full items-start justify-center pt-3 text-center text-[26px] font-black text-white/90 [text-shadow:0_2px_6px_rgba(0,0,0,.35)]">
                  {rank}
                </span>
              </Box3D>
            </div>
          ))}
        </div>

        {/* خط براق زیر سکو */}
        <span
          className="absolute inset-x-8 h-px"
          style={{
            top: 278,
            background: `linear-gradient(90deg, transparent, ${SKY}, transparent)`,
          }}
        />

        {/* ردیف‌های بعدی */}
        <div
          dir="ltr"
          className="absolute inset-x-7 flex flex-col gap-2"
          style={{ top: 296, transform: "translateZ(10px)" }}
        >
          {ROWS.map(({ r, w }) => (
            <div
              key={r}
              className="flex h-10 items-center gap-3 rounded-xl border border-white/10 bg-white/[.06] px-3"
            >
              <span className="w-4 text-center text-sm font-bold text-white/70">
                {r}
              </span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white/10">
                <FaUser className="h-3 w-3 text-white/60" />
              </span>
              <span
                className="h-2 flex-1 rounded-full bg-white/15"
                style={{ maxWidth: `${w}%` }}
              />
              <span
                className="ml-auto h-2 w-10 rounded-full"
                style={{
                  background: `linear-gradient(90deg, ${SKY}, ${BLUE})`,
                }}
              />
            </div>
          ))}
        </div>

        {/* دکمه */}
        <div
          className="absolute inset-x-0 bottom-[26px] flex justify-center"
          style={{ transform: "translateZ(28px)" }}
        >
          <Link
            href="/leaderboard"
            draggable={false}
            dir="rtl"
            className="flex h-11 items-center gap-2.5 rounded-full px-7 text-[15px] font-bold text-white outline-none transition duration-200 hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white active:scale-95"
            style={{
              background: `linear-gradient(135deg, ${SKY}, ${BLUE})`,
              boxShadow:
                "0 10px 26px rgba(23,105,255,.55), 0 0 0 3px rgba(56,189,248,.2)",
            }}
          >
            مشاهده
            <FaArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </Bezel>
  );
}

/* ═════════════ دیوارهای ۳ و ۵: تبلیغ ═════════════ */
type Ad = {
  icon: IconType;
  title: string;
  sub: string;
  cta: string;
  href: string;
  bg: string;
};

const ADS: Ad[] = [
  {
    icon: FaGraduationCap,
    title: "ثبت‌نام ترم جدید آغاز شد",
    sub: "همین حالا مسیر آینده‌ات را انتخاب کن",
    cta: "مشاهده جزئیات",
    href: "#",
    bg: `linear-gradient(155deg, ${BLUE}, #0b2a73 72%)`,
  },
  {
    icon: FaRocket,
    title: "فضای تبلیغاتی شما",
    sub: "برندتان را مقابل هزاران دانشجو نشان دهید",
    cta: "تماس با ما",
    href: "#",
    bg: `linear-gradient(155deg, ${SKY}, ${BLUE} 82%)`,
  },
];

const AD_CHIPS: IconType[] = [FaUsers, FaBook, FaMedal];

function AdPanel({ ad }: { ad: Ad }) {
  const Icon = ad.icon;
  return (
    <Bezel
      bg={ad.bg}
      decor={
        <>
          <span
            className="absolute -right-12 -top-12 h-64 w-64 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(255,255,255,.3), transparent 70%)",
            }}
          />
          <span
            className="absolute -bottom-20 -left-12 h-64 w-64 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(0,0,0,.38), transparent 70%)",
            }}
          />
          <span
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.14) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
        </>
      }
    >
      <div
        dir="rtl"
        className="absolute inset-x-0 top-[30px] flex justify-center"
        style={{ transform: "translateZ(16px)" }}
      >
        <span className="flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 text-[11px] font-bold text-white">
          <FaBullhorn className="h-3 w-3" />
          تبلیغات
        </span>
      </div>

      <div
        className="absolute inset-x-0 top-[84px] flex justify-center"
        style={{ transform: "translateZ(44px)" }}
      >
        <span
          className="grid h-[92px] w-[92px] place-items-center rounded-full"
          style={{
            background: "linear-gradient(145deg, #ffffff, #cfe9ff)",
            boxShadow:
              "0 22px 44px rgba(0,0,0,.35), 0 0 0 10px rgba(255,255,255,.14), 0 0 0 22px rgba(255,255,255,.07)",
          }}
        >
          <Icon className="h-10 w-10" style={{ color: BLUE }} />
        </span>
      </div>

      <div
        dir="rtl"
        className="absolute inset-x-8 top-[222px] text-center"
        style={{ transform: "translateZ(26px)" }}
      >
        <h3 className="text-[22px] font-black leading-tight text-white [text-shadow:0_3px_12px_rgba(0,0,0,.35)]">
          {ad.title}
        </h3>
        <p className="mt-2 text-[13px] leading-6 text-white/80">{ad.sub}</p>
      </div>

      <div
        className="absolute inset-x-0 top-[328px] flex justify-center gap-3"
        style={{ transform: "translateZ(20px)" }}
      >
        {AD_CHIPS.map((C, i) => (
          <span
            key={i}
            className="grid h-9 w-9 place-items-center rounded-xl border border-white/25 bg-white/15"
          >
            <C className="h-4 w-4 text-white" />
          </span>
        ))}
      </div>

      <div
        className="absolute inset-x-0 bottom-[28px] flex justify-center"
        style={{ transform: "translateZ(34px)" }}
      >
        <a
          href={ad.href}
          draggable={false}
          dir="rtl"
          className="flex h-11 items-center gap-2.5 rounded-full bg-white px-6 text-[14px] font-bold outline-none transition duration-200 hover:scale-105 focus-visible:ring-2 focus-visible:ring-white active:scale-95"
          style={{ color: BLUE, boxShadow: "0 10px 24px rgba(0,0,0,.35)" }}
        >
          {ad.cta}
          <FaArrowLeft className="h-3 w-3" />
        </a>
      </div>
    </Bezel>
  );
}

/* ═════════════ دکورها ═════════════ */
function GlassWindow() {
  return (
    <>
      <div
        className="absolute -inset-2 rounded-xl"
        style={{
          background: "#0c172b",
          boxShadow:
            "0 0 0 2px rgba(125,211,252,.3), 0 0 80px 6px rgba(56,189,248,.24)",
        }}
      />
      <div
        className="absolute inset-0 rounded-md"
        style={{
          transform: "translateZ(4px)",
          background:
            "linear-gradient(90deg, transparent 49%, #0c172b 49% 51%, transparent 51%), linear-gradient(180deg, transparent 49.2%, #0c172b 49.2% 50.8%, transparent 50.8%), linear-gradient(160deg, #e0f2fe, #7dd3fc 38%, #38bdf8 62%, #1769ff)",
          boxShadow: "inset 0 0 50px rgba(255,255,255,.35)",
        }}
      />
      <div
        className="absolute rounded"
        style={{
          left: -10,
          right: -10,
          bottom: -14,
          height: 12,
          transform: "translateZ(14px)",
          background: "linear-gradient(180deg,#27385c,#111c33)",
          boxShadow: "0 8px 14px rgba(0,0,0,.5)",
        }}
      />
    </>
  );
}

function Plant({ side = "left" }: { side?: "left" | "right" }) {
  return (
    <div className="hw-plant absolute inset-0" style={P3D}>
      <div
        className="absolute bottom-0"
        style={{
          ...P3D,
          left: side === "left" ? 0 : 86,
          transform: "translateZ(8px)",
        }}
      >
        <Box3D
          w={84}
          h={96}
          d={84}
          front="linear-gradient(180deg,#e2e8f0,#94a3b8)"
          side="linear-gradient(180deg,#64748b,#475569)"
          top="#334155"
        />
      </div>
      <div
        className="absolute inset-x-0 flex justify-center"
        style={{ bottom: 88, transform: "translateZ(50px)" }}
      >
        <FaSeedling className="h-44 w-44 text-emerald-400 drop-shadow-[0_10px_18px_rgba(0,0,0,.5)]" />
      </div>
    </div>
  );
}

function Pillar() {
  return (
    <Box3D
      w={PILLAR}
      h={HH}
      d={46}
      front="linear-gradient(90deg, transparent 46%, rgba(125,211,252,.9) 46% 54%, transparent 54%), linear-gradient(90deg,#16233f,#1c2c4d 50%,#16233f)"
      side="#0b1324"
      top="#0b1324"
    />
  );
}

/* ═════════════ دیوار ۴: میز، چراغ مطالعه و کتاب ═════════════ */
const WOOD_TOP = "linear-gradient(90deg,#8a5a34,#b07a48 50%,#8a5a34)";
const WOOD_FRONT = "linear-gradient(180deg,#a56f3f,#7a4b27)";
const WOOD_SIDE = "#5f3a1d";
const LEG_FRONT = "linear-gradient(90deg,#4a3118,#2e1d0c)";

function DeskLamp({ on, swing }: { on: boolean; swing: boolean }) {
  return (
    <div
      className={swing ? "hw-lamp-swing absolute inset-0" : "absolute inset-0"}
      style={{ transformOrigin: "60px 0" }}
    >
      {/* نخ آویز از زیر کاسه به سمت پایین؛ با حرکت چراغ کمی تاب می‌خورد */}
      <span
        className={swing ? "hw-lamp-pull absolute" : "absolute"}
        style={{
          left: 103,
          top: 91,
          width: 3,
          height: 43,
          transformOrigin: "50% 0",
          zIndex: 8,
        }}
      >
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background: "linear-gradient(90deg,#80613a,#f8df9b 48%,#8d6a3e)",
            boxShadow: "0 1px 3px rgba(0,0,0,.55)",
          }}
        />
        <span
          className="absolute -bottom-[7px] -left-[4px] h-[11px] w-[11px] rounded-full border border-amber-100/80"
          style={{
            background:
              "radial-gradient(circle at 30% 25%,#fff4c9,#c18b3f 65%,#68451e)",
            boxShadow:
              "0 2px 5px rgba(0,0,0,.45),0 0 7px rgba(255,215,140,.28)",
          }}
        />
      </span>
      {/* مخروط نور */}
      <span
        className="pointer-events-none absolute"
        style={{
          left: -18,
          top: 88,
          width: 190,
          height: 150,
          transformOrigin: "50% 0",
          transform: "rotate(-12deg)",
          clipPath: "polygon(32% 0, 68% 0, 100% 100%, 0 100%)",
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(255,239,190,.42), rgba(255,218,145,.20) 42%, rgba(255,214,140,0) 78%)",
          opacity: on ? 1 : 0,
          transition: "opacity .45s ease",
        }}
      />
      {/* پایه */}
      <span
        className="absolute bottom-0 rounded-[50%]"
        style={{
          left: 18,
          width: 74,
          height: 14,
          background: "linear-gradient(180deg,#9fb0c8,#3b4a66)",
          boxShadow: "0 6px 10px rgba(0,0,0,.45)",
        }}
      />
      {/* ساق */}
      <span
        className="absolute rounded"
        style={{
          left: 52,
          bottom: 10,
          width: 6,
          height: 128,
          transformOrigin: "50% 100%",
          transform: "rotate(7deg)",
          background: "linear-gradient(90deg,#c5d0e2,#56657f)",
        }}
      />
      {/* لامپ */}
      <span
        className="absolute rounded-full"
        style={{
          left: 44,
          top: 94,
          width: 34,
          height: 14,
          background: on ? "#fff3c8" : "#4b5568",
          boxShadow: on
            ? "0 0 10px 4px rgba(255,231,174,.9), 0 0 30px 14px rgba(255,205,120,.42)"
            : "none",
          transition: "background .35s ease, box-shadow .35s ease",
        }}
      />
      {/* هاله‌ی نرم اطراف کاسه */}
      <span
        className="pointer-events-none absolute rounded-full"
        style={{
          left: 12,
          top: 42,
          width: 118,
          height: 78,
          background:
            "radial-gradient(ellipse, rgba(255,220,150,.32), transparent 72%)",
          opacity: on ? 1 : 0,
          filter: "blur(5px)",
          transition: "opacity .4s ease",
        }}
      />
      {/* کاسه */}
      <span
        className="absolute"
        style={{
          left: 22,
          top: 52,
          width: 96,
          height: 50,
          transformOrigin: "50% 0",
          transform: "rotate(-12deg)",
          clipPath: "polygon(18% 0, 82% 0, 100% 100%, 0 100%)",
          background:
            "linear-gradient(180deg,#f4e7c8 0%,#c5b28c 18%,#71809a 56%,#34435e 100%)",
          boxShadow:
            "0 8px 18px rgba(0,0,0,.28), inset 0 2px 5px rgba(255,255,255,.55)",
        }}
      >
        <span
          className="absolute inset-x-[10%] bottom-0 h-2"
          style={{
            background: on
              ? "linear-gradient(90deg,#fff8df,#ffd98d)"
              : "#3a4458",
            boxShadow: on ? "0 0 18px rgba(255,220,150,.75)" : "none",
            transition: "background .35s ease",
          }}
        />
      </span>
    </div>
  );
}

function TableScene() {
  const [on, setOn] = useState(true);
  const [lampTouched, setLampTouched] = useState(false);
  const [lampSwing, setLampSwing] = useState(0);
  const [bookTouched, setBookTouched] = useState(false);

  const openBook = () => {
    setBookTouched(true);
    window.dispatchEvent(new Event(BOOK_EVENT));
  };
  const toggleLamp = () => {
    setLampTouched(true);
    setLampSwing((v) => v + 1);
    setOn((v) => !v);
  };

  return (
    <>
      {/* درخشش گرم چراغ روی دیوار */}
      <span
        className="pointer-events-none absolute"
        style={{
          left: -64,
          right: -64,
          top: 0,
          height: 400,
          transform: "translateZ(1px)",
          background:
            "radial-gradient(ellipse 44% 48% at 31% 35%, rgba(255,226,165,.24), rgba(255,214,140,.11) 42%, transparent 76%)",
          opacity: on ? 1 : 0,
          transition: "opacity .5s ease",
        }}
      />

      {/* میز */}
      <div className="absolute" style={{ ...P3D, left: 10, top: 300 }}>
        <Box3D
          w={440}
          h={20}
          d={150}
          front={WOOD_FRONT}
          side={WOOD_SIDE}
          top={WOOD_TOP}
        />
      </div>
      {[40, 386].map((x) => (
        <div
          key={x}
          className="absolute"
          style={{ ...P3D, left: x, top: 320, transform: "translateZ(25px)" }}
        >
          <Box3D
            w={24}
            h={150}
            d={100}
            front={LEG_FRONT}
            side="#24160a"
            top="#24160a"
          />
        </div>
      ))}
      <div
        className="absolute"
        style={{ ...P3D, left: 64, top: 414, transform: "translateZ(25px)" }}
      >
        <Box3D
          w={332}
          h={12}
          d={100}
          front={WOOD_FRONT}
          side={WOOD_SIDE}
          top={WOOD_TOP}
        />
      </div>

      {/* چراغ */}
      <div
        role="button"
        tabIndex={0}
        aria-label={on ? "خاموش کردن چراغ" : "روشن کردن چراغ"}
        onClick={toggleLamp}
        onKeyDown={(e) =>
          (e.key === "Enter" || e.key === " ") &&
          (e.preventDefault(), toggleLamp())
        }
        className="absolute cursor-pointer outline-none"
        style={{
          left: 50,
          top: 90,
          width: 120,
          height: 210,
          transform: "translateZ(70px)",
        }}
      >
        <DeskLamp key={lampSwing} on={on} swing={lampTouched} />
      </div>
      <Hint left={104} top={46} z={90} hidden={lampTouched} />

      {/* کتاب */}
      <div
        role="button"
        tabIndex={0}
        aria-label="باز کردن کتاب"
        onClick={openBook}
        onKeyDown={(e) =>
          (e.key === "Enter" || e.key === " ") &&
          (e.preventDefault(), openBook())
        }
        className="absolute cursor-pointer outline-none"
        style={{
          ...P3D,
          left: 275,
          top: 140,
          width: 120,
          height: 160,
          transformOrigin: "50% 100%",
          transform: "translateZ(56px) rotateX(10deg)",
        }}
      >
        <Box3D
          w={120}
          h={160}
          d={26}
          front="linear-gradient(125deg,#174b48 0%,#123b3b 42%,#092a31 100%)"
          side="linear-gradient(90deg,#f8f0d9,#d8cba9 45%,#a99a78)"
          top="linear-gradient(135deg,#fff5d9,#cfc19d)"
        >
          {/* لبه‌ی صفحات و عطف چرمی */}
          <span className="absolute inset-y-1 right-0 w-[5px] bg-gradient-to-l from-[#fff8e6] via-[#d8cba9] to-[#9b8a67]" />
          <span className="absolute inset-y-0 left-0 w-[10px] bg-gradient-to-r from-[#061d20] via-[#315b50] to-[#0b302f] shadow-[2px_0_5px_rgba(0,0,0,.45)]" />
          <span className="absolute inset-[9px] rounded-[3px] border border-amber-300/75" />
          <span className="absolute inset-[14px] rounded-[2px] border border-amber-100/25" />
          <span className="absolute inset-x-0 top-[23px] text-center text-[8px] font-extrabold tracking-[.2em] text-amber-100/90">
            CLICK UNIVERSITY
          </span>
          <span className="absolute left-1/2 top-[48px] grid h-[48px] w-[48px] -translate-x-1/2 place-items-center rounded-full border border-amber-200/70 bg-gradient-to-br from-[#d6b66e]/25 to-[#071f24]/60 shadow-[0_3px_10px_rgba(0,0,0,.35)]">
            <FaBookOpen className="h-7 w-7 text-amber-200 drop-shadow-[0_2px_4px_rgba(0,0,0,.6)]" />
          </span>
          <span className="absolute inset-x-7 top-[108px] h-px bg-gradient-to-r from-transparent via-amber-200/80 to-transparent" />
          <span className="absolute inset-x-0 top-[116px] text-center text-[7px] font-bold tracking-[.16em] text-amber-100/85">
            LEARN · GROW · CREATE
          </span>
          <span className="absolute bottom-[12px] left-1/2 h-[3px] w-[22px] -translate-x-1/2 rounded-full bg-amber-300/80 shadow-[0_0_7px_rgba(245,200,110,.35)]" />
          <span
            className="absolute inset-0 bg-black transition-opacity duration-500"
            style={{ opacity: on ? 0 : 0.45 }}
          />
        </Box3D>
      </div>
      <Hint left={319} top={96} z={90} hidden={bookTouched} />
    </>
  );
}

/* ═════════════ دیوار ۶: آسانسور ═════════════ */
type HallwayPage = { title: string; href: string; Icon: IconType };

const PUBLIC_PAGES: HallwayPage[] = [
  { title: "لیدربورد", href: "/leaderboard", Icon: FaTrophy },
  { title: "مسیرهای یادگیری", href: "/paths", Icon: FaRoute },
  { title: "پشتیبانی", href: "/support", Icon: FaHeadset },
  { title: "دوره‌ها", href: "/courses", Icon: FaBookOpen },
];

const NOTIFICATIONS_PAGE: HallwayPage = {
  title: "اعلان‌ها",
  href: "/notifications",
  Icon: FaBell,
};

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

const DOOR_STEEL =
  "repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 2px, transparent 2px 6px), linear-gradient(90deg,#b4c0d4,#7e8da6 45%,#56657f)";

function Wall6() {
  const [open, setOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const toggle = () => setOpen((v) => !v);
  const ex = (WW - 360) / 2;
  const pages = isAuthenticated
    ? [...PUBLIC_PAGES.slice(0, 3), NOTIFICATIONS_PAGE, PUBLIC_PAGES[3]]
    : PUBLIC_PAGES;

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const response = await fetch(`${API_BASE}/profile`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          if (active) setIsAuthenticated(false);
          return;
        }

        const result = await response.json();
        const user = result?.data ?? result?.user ?? result;
        if (active) setIsAuthenticated(Boolean(user?.id));
      } catch {
        if (active) setIsAuthenticated(false);
      }
    };

    void checkSession();
    return () => {
      active = false;
    };
  }, []);

  const doorStyle = (side: "left" | "right"): CSSProperties => ({
    [side]: 0,
    top: 0,
    bottom: 0,
    width: "50%",
    background: DOOR_STEEL,
    boxShadow:
      side === "left"
        ? "inset -3px 0 0 rgba(0,0,0,.45)"
        : "inset 3px 0 0 rgba(0,0,0,.45)",
    transform: open
      ? `translateX(${side === "left" ? "-101%" : "101%"})`
      : "translateX(0)",
    transition: "transform 1.1s cubic-bezier(.65,0,.25,1)",
    pointerEvents: open ? "none" : "auto",
  });

  return (
    <>
      <At x={0} y={HH - 250} w={170} h={250}>
        <Plant />
      </At>
      <At x={rx(0, 170)} y={HH - 250} w={170} h={250}>
        <Plant />
      </At>

      {/* آسانسور */}
      <At x={ex} y={HH - 520} w={360} h={520}>
        <div
          className="absolute inset-0 rounded-t-[26px]"
          style={{
            background: METAL,
            boxShadow:
              "0 30px 70px rgba(0,0,0,.6), 0 0 100px rgba(56,189,248,.16)",
          }}
        />
        <div
          className="absolute inset-[7px] rounded-t-[20px]"
          style={{ background: "linear-gradient(180deg,#1b2742,#0f1a30)" }}
        />

        {/* نمایشگر طبقه */}
        <div
          className="absolute inset-x-0 top-[14px] mx-auto flex h-9 w-32 items-center justify-center gap-2 rounded-lg"
          style={{
            background: "#05080f",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,.12)",
            transform: "translateZ(3px)",
          }}
        >
          <FaAngleUp
            className="h-4 w-4"
            style={{ color: open ? SKY : "#475569" }}
          />
          {pages.map((page) => (
            <span
              key={page.href}
              className="h-1.5 w-1.5 rounded-full"
              style={{
                background: open ? SKY : "#334155",
                transition: "background .4s ease",
              }}
            />
          ))}
        </div>

        {/* دهانه */}
        <div
          className="absolute overflow-hidden rounded-t-md"
          style={{
            left: 30,
            right: 30,
            top: 62,
            bottom: 0,
            background: "#05080f",
            transform: "translateZ(3px)",
          }}
        >
          {/* داخل کابین */}
          <div
            className="absolute inset-0 flex flex-col justify-center gap-2.5 px-5"
            style={{
              background:
                "radial-gradient(ellipse 80% 22% at 50% 0%, rgba(255,240,200,.45), transparent 70%), linear-gradient(90deg, rgba(0,0,0,.4), transparent 18% 82%, rgba(0,0,0,.4)), linear-gradient(180deg,#0f1c3a,#16294d)",
              pointerEvents: open ? "auto" : "none",
            }}
          >
            {pages.map(({ title, href, Icon }, i) => (
              <Link
                key={title}
                href={href}
                tabIndex={open ? 0 : -1}
                draggable={false}
                dir="rtl"
                className="flex h-[62px] items-center gap-3 rounded-2xl border border-white/15 px-4 text-[15px] font-bold text-white outline-none hover:brightness-125 focus-visible:ring-2 focus-visible:ring-white"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(56,189,248,.22), rgba(23,105,255,.3))",
                  boxShadow: "0 8px 18px rgba(0,0,0,.3)",
                  opacity: open ? 1 : 0,
                  transform: open ? "none" : "translateY(-14px)",
                  transition:
                    "opacity .45s ease, transform .45s ease, filter .2s ease",
                  transitionDelay: open
                    ? `${600 + i * 90}ms, ${600 + i * 90}ms, 0ms`
                    : "0ms",
                }}
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="flex-1">{title}</span>
                <FaAngleLeft className="h-4 w-4 text-white/60" />
              </Link>
            ))}
          </div>

          {/* درهای آسانسور */}
          <div
            role="button"
            tabIndex={open ? -1 : 0}
            aria-label="باز کردن آسانسور"
            onClick={toggle}
            onKeyDown={(e) =>
              (e.key === "Enter" || e.key === " ") &&
              (e.preventDefault(), toggle())
            }
            className="absolute cursor-pointer outline-none"
            style={doorStyle("left")}
          />
          <div
            onClick={toggle}
            className="absolute cursor-pointer"
            style={doorStyle("right")}
          />
        </div>

        <Hint left={164} top={280} z={30} hidden={open} />
      </At>

      {/* پنل احضار */}
      <At x={ex + 360 + 34} y={HH - 300} w={56} h={124}>
        <div
          className="absolute inset-0 rounded-xl"
          style={{ background: METAL, boxShadow: "0 12px 26px rgba(0,0,0,.5)" }}
        />
        <div
          className="absolute inset-x-0 top-[14px] flex flex-col items-center gap-3"
          style={{ transform: "translateZ(6px)" }}
        >
          {[FaAngleUp, FaAngleDown].map((C, i) => (
            <button
              key={i}
              type="button"
              aria-label={open ? "بستن آسانسور" : "باز کردن آسانسور"}
              onClick={toggle}
              className="grid h-[38px] w-[38px] place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white"
              style={{
                background: open
                  ? `linear-gradient(135deg, ${SKY}, ${BLUE})`
                  : "linear-gradient(135deg,#1b2742,#0b1324)",
                boxShadow: open
                  ? "0 0 18px rgba(56,189,248,.7)"
                  : "inset 0 0 0 2px rgba(255,255,255,.25)",
                transition: "background .4s ease, box-shadow .4s ease",
              }}
            >
              <C className="h-4 w-4 text-white" />
            </button>
          ))}
        </div>
      </At>
    </>
  );
}

/* ═════════════ کتاب (روی صفحه می‌آد جلو) ═════════════ */
const BOOK_PAGES = [
  {
    title: "فصل اول",
    sub: "آغاز سفر",
    text: [
      "این یک متن آزمایشی است که بعداً با محتوای اصلی کتاب جایگزین می‌شود. هر راهی با یک قدم کوچک شروع می‌شود و هر دانشگاهی با یک پرسش.",
      "در راهروهای طولانی دانشگاه، صدای قدم‌ها با زمزمه‌ی کتاب‌ها یکی می‌شود. کسی که می‌خواهد یاد بگیرد، پیش از هر چیز باید کنجکاو باشد.",
      "پیشرفت واقعی از تکرار روزانه می‌آید، نه از تلاش‌های ناگهانی. هر روز کمی بخوان، کمی بنویس و کمی بپرس.",
    ],
  },
  {
    title: "فصل دوم",
    sub: "ادامه‌ی مسیر",
    text: [
      "اینجا هم متن آزمایشی دیگری قرار دارد تا ظاهر دو صفحه‌ی کتاب بررسی شود. بعداً می‌توانی هر متنی را جای آن بگذاری.",
      "دانش مثل نور است؛ هر چه بیشتر به اشتراک گذاشته شود، راهرو روشن‌تر می‌شود و دیگران هم راه را بهتر می‌بینند.",
      "پایان این صفحه فقط آغاز صفحه‌ی بعدی است. کتاب را ببند و راهت را ادامه بده.",
    ],
  },
];

function BookReader({ onOpenChange }: { onOpenChange: (v: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener(BOOK_EVENT, on);
    return () => window.removeEventListener(BOOK_EVENT, on);
  }, []);

  const close = useCallback(() => {
    setClosing(true);
    window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 260);
  }, []);

  useEffect(() => {
    onOpenChange(open);
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, close, onOpenChange]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="کتاب"
      className="absolute inset-0 z-30 grid place-items-center p-4"
      style={{
        background: "rgba(2,6,16,.8)",
        opacity: closing ? 0 : 1,
        transition: "opacity .26s ease",
        animation: "hw-fade .3s ease both",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        className="hw-pop relative w-full max-w-[760px]"
        style={{
          perspective: 1800,
          animation: "hw-book-in .7s cubic-bezier(.2,.9,.3,1) both",
          transform: closing ? "translateY(30px) scale(.9)" : undefined,
          transition: "transform .26s ease",
        }}
      >
        <button
          type="button"
          aria-label="بستن"
          onClick={close}
          className="absolute -right-2 -top-3 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/30 text-white outline-none focus-visible:ring-2 focus-visible:ring-white"
          style={{
            background: `linear-gradient(135deg, ${SKY}, ${BLUE})`,
            boxShadow: "0 8px 20px rgba(23,105,255,.5)",
          }}
        >
          <FaXmark className="h-4 w-4" />
        </button>

        <div
          className="relative rounded-2xl p-2"
          style={{
            background: "linear-gradient(135deg,#1a3a8a,#0b1f5c)",
            boxShadow:
              "0 30px 80px rgba(0,0,0,.65), inset 0 0 0 1px rgba(255,255,255,.12)",
          }}
        >
          <div
            dir="rtl"
            className="max-h-[72dvh] touch-pan-y overflow-y-auto overscroll-contain rounded-lg md:grid md:grid-cols-2"
            style={{ background: "#f3ebd7" }}
          >
            {BOOK_PAGES.map((p, i) => (
              <article
                key={p.title}
                className="p-6 md:min-h-[420px] md:p-8"
                style={{
                  color: "#2b2314",
                  background:
                    i === 0
                      ? "linear-gradient(270deg,#f6efdd 75%,#ddd1b2)"
                      : "linear-gradient(90deg,#f6efdd 75%,#ddd1b2)",
                }}
              >
                <div className="mb-4 flex items-center gap-2.5">
                  <FaBookOpen
                    className="h-5 w-5"
                    style={{ color: "#1a3a8a" }}
                  />
                  <h3
                    className="text-xl font-extrabold"
                    style={{ color: "#1a3a8a" }}
                  >
                    {p.title}
                  </h3>
                </div>
                <p className="mb-4 text-[13px] font-bold opacity-60">{p.sub}</p>
                {p.text.map((t, j) => (
                  <p key={j} className="mb-3 text-[15px] leading-8">
                    {t}
                  </p>
                ))}
                <p className="mt-6 text-center text-xs opacity-50">{i + 1}</p>
              </article>
            ))}
          </div>
          <span
            className="pointer-events-none absolute inset-y-2 left-1/2 hidden w-14 -translate-x-1/2 md:block"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(60,40,10,.28), transparent)",
            }}
          />
        </div>

        {/* جلد کتاب (اول بسته‌ست، بعد باز می‌شه) */}
        <div
          className="hw-cover pointer-events-none absolute inset-0 grid place-items-center rounded-2xl"
          style={{
            transformOrigin: "left center",
            backfaceVisibility: "hidden",
            background: "linear-gradient(135deg,#2a63e6,#0f2a80 65%,#0b1f5c)",
            boxShadow:
              "inset 0 0 0 10px rgba(0,0,0,.18), inset 0 0 0 12px rgba(252,211,77,.5)",
            animation: "hw-cover 1s .5s cubic-bezier(.6,0,.2,1) both",
          }}
        >
          <FaBookOpen className="h-16 w-16 text-amber-200" />
        </div>
      </div>
    </div>
  );
}

/* ═════════════ تابلو اختصاصی هر صفحه ═════════════ */
type PageWallProps = {
  title: string;
  subtitle: string;
  description: string;
  href: string;
  Icon: IconType;
  accent: string;
  details: string[];
};

function PageWall3D({
  title,
  subtitle,
  description,
  href,
  Icon,
  accent,
  details,
  compact = false,
}: PageWallProps & { compact?: boolean }) {
  return (
    <Bezel bg={`linear-gradient(155deg, ${accent}33, #101c36 48%, #080f20)`}>
      <div
        className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full"
        style={{
          background: `radial-gradient(circle, ${accent}55, transparent 70%)`,
          transform: "translateZ(8px)",
        }}
      />
      <div
        className={`absolute inset-x-0 flex justify-center ${compact ? "top-5" : "top-9"}`}
        style={{ transform: "translateZ(24px)" }}
      >
        <span
          className={`grid place-items-center rounded-[28px] border border-white/25 ${compact ? "h-[62px] w-[62px] rounded-[20px]" : "h-[88px] w-[88px]"}`}
          style={{
            background: `linear-gradient(145deg, ${accent}, #10265a)`,
            boxShadow: `0 18px 42px ${accent}55, inset 0 1px 0 rgba(255,255,255,.35)`,
          }}
        >
          <Icon
            className={compact ? "h-7 w-7 text-white" : "h-10 w-10 text-white"}
          />
        </span>
      </div>
      <div
        dir="rtl"
        className={`absolute inset-x-8 text-center ${compact ? "top-[105px]" : "top-[154px]"}`}
        style={{ transform: "translateZ(20px)" }}
      >
        <p
          className={`font-bold tracking-widest text-white/55 ${compact ? "mb-1 text-[9px]" : "mb-2 text-[11px]"}`}
        >
          {subtitle}
        </p>
        <h2
          className={`font-black text-white [text-shadow:0_3px_14px_rgba(0,0,0,.4)] ${compact ? "text-[21px]" : "text-[27px]"}`}
        >
          {title}
        </h2>
        <p
          className={
            compact
              ? "mt-1.5 text-[10px] leading-5 text-white/70"
              : "mt-3 text-[13px] leading-7 text-white/70"
          }
        >
          {description}
        </p>
      </div>
      <div
        dir="rtl"
        className={`absolute inset-x-10 flex flex-col ${compact ? "top-[218px] gap-1.5" : "top-[292px] gap-3"}`}
        style={{ transform: "translateZ(18px)" }}
      >
        {details.map((detail, index) => (
          <div
            key={detail}
            className={`flex items-center rounded-xl border border-white/10 bg-white/[.07] ${compact ? "h-8 gap-2 px-3" : "h-11 gap-3 px-4"}`}
          >
            <span
              className={`grid place-items-center rounded-lg font-black text-white ${compact ? "h-5 w-5 text-[10px]" : "h-6 w-6 text-xs"}`}
              style={{ background: `${accent}bb` }}
            >
              {index + 1}
            </span>
            <span
              className={
                compact
                  ? "text-[10px] font-semibold text-white/85"
                  : "text-[12px] font-semibold text-white/85"
              }
            >
              {detail}
            </span>
          </div>
        ))}
      </div>
      <div
        className={`absolute inset-x-0 flex justify-center ${compact ? "bottom-7" : "bottom-7"}`}
        style={{ transform: "translateZ(30px)" }}
      >
        <Link
          href={href}
          draggable={false}
          dir="rtl"
          className={`flex items-center rounded-full font-bold text-white outline-none transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white active:scale-95 ${compact ? "h-7 gap-1 px-4 text-[10px]" : "h-11 gap-2.5 px-7 text-[14px]"}`}
          style={{
            background: `linear-gradient(135deg, ${accent}, #1769ff)`,
            boxShadow: `0 10px 26px ${accent}55`,
          }}
        >
          ورود به صفحه
          <FaArrowLeft className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
        </Link>
      </div>
    </Bezel>
  );
}

/* ═════════════ دیوارها (به ترتیب نمایش) ═════════════ */
const WALLS: ReactNode[] = [
  /* ۱) خوش‌آمدگویی */
  <Fragment key="wall-welcome">
    <At x={0} y={HH - 250} w={170} h={250}>
      <Plant side="left" />
    </At>
    <At x={(WW - 440) / 2} y={(HH - 290) / 2 - 20} w={440} h={290} z={6}>
      <Welcome />
    </At>
    <At x={rx(0, 170)} y={HH - 250} w={170} h={250}>
      <Plant side="right" />
    </At>
  </Fragment>,

  /* ۲) دیوار اختصاصی لیدربورد */
  <Fragment key="wall-leaderboard">
    <At x={0} y={HH - 250} w={170} h={250}>
      <Plant side="left" />
    </At>
    <At x={(WW - 440) / 2} y={(HH - 560) / 2} w={440} h={560} z={6}>
      <Leaderboard3D />
    </At>
    <At x={rx(0, 170)} y={HH - 250} w={170} h={250}>
      <Plant side="right" />
    </At>
  </Fragment>,

  /* ۳) دیوار اختصاصی مسیرهای یادگیری */
  <Fragment key="wall-paths">
    <At x={0} y={HH - 250} w={170} h={250}>
      <Plant side="left" />
    </At>
    <At x={(WW - 440) / 2} y={(HH - 520) / 2} w={440} h={520} z={6}>
      <PageWall3D
        title="مسیرهای یادگیری"
        subtitle="LEARNING PATHS"
        description="مسیر مناسب خودت را انتخاب کن و قدم‌به‌قدم مهارت‌های تازه یاد بگیر."
        href="/paths"
        Icon={FaRoute}
        accent="#38bdf8"
        details={[
          "مسیرهای آموزشی هدفمند",
          "برنامه‌ریزی مرحله‌به‌مرحله",
          "پیگیری پیشرفت یادگیری",
        ]}
        compact
      />
    </At>
    <At x={rx(0, 170)} y={HH - 250} w={170} h={250}>
      <Plant side="right" />
    </At>
  </Fragment>,

  /* ۴) دیوار اختصاصی پشتیبانی */
  <Fragment key="wall-support">
    <At x={0} y={HH - 250} w={170} h={250}>
      <Plant side="left" />
    </At>
    <At x={(WW - 440) / 2} y={(HH - 520) / 2} w={440} h={520} z={6}>
      <PageWall3D
        title="پشتیبانی"
        subtitle="STUDENT SUPPORT"
        description="اگر در استفاده از دانشگاه کلیک به راهنمایی نیاز داری، از این بخش کمک بگیر."
        href="/support"
        Icon={FaHeadset}
        accent="#a78bfa"
        details={[
          "ارتباط با تیم پشتیبانی",
          "پیگیری درخواست‌ها",
          "دریافت راهنمایی",
        ]}
        compact
      />
    </At>
    <At x={rx(0, 170)} y={HH - 250} w={170} h={250}>
      <Plant side="right" />
    </At>
  </Fragment>,

  /* ۵) دیوار اختصاصی دوره‌ها */
  <Fragment key="wall-courses">
    <At x={0} y={HH - 250} w={170} h={250}>
      <Plant side="left" />
    </At>
    <At x={(WW - 440) / 2} y={(HH - 520) / 2} w={440} h={520} z={6}>
      <PageWall3D
        title="دوره‌ها"
        subtitle="COURSES"
        description="دوره‌های آموزشی را ببین، موضوع موردعلاقه‌ات را پیدا کن و یادگیری را شروع کن."
        href="/courses"
        Icon={FaBookOpen}
        accent="#f59e0b"
        details={[
          "مشاهده فهرست دوره‌ها",
          "بررسی محتوای آموزشی",
          "شروع یادگیری",
        ]}
        compact
      />
    </At>
    <At x={rx(0, 170)} y={HH - 250} w={170} h={250}>
      <Plant side="right" />
    </At>
  </Fragment>,

  /* ۶) دیوار اختصاصی اعلان‌ها */
  <Fragment key="wall-notifications">
    <At x={0} y={HH - 250} w={170} h={250}>
      <Plant side="left" />
    </At>
    <At x={(WW - 440) / 2} y={(HH - 520) / 2} w={440} h={520} z={6}>
      <PageWall3D
        title="اعلان‌ها"
        subtitle="NOTIFICATIONS"
        description="خبرها و اطلاعیه‌های مهم دانشگاه را در یک‌جا دنبال کن."
        href="/notifications"
        Icon={FaBell}
        accent="#ec4899"
        details={[
          "اطلاعیه‌های جدید",
          "خبرهای دانشگاه",
          "به‌روزرسانی‌های حساب کاربری",
        ]}
        compact
      />
    </At>
    <At x={rx(0, 170)} y={HH - 250} w={170} h={250}>
      <Plant side="right" />
    </At>
  </Fragment>,

  /* ۷) میز مطالعه */
  <Fragment key="wall-study-desk">
    <At x={0} y={HH - 250} w={170} h={250}>
      <Plant side="left" />
    </At>
    <At x={(WW - 440) / 2} y={(HH - 520) / 2 + 24} w={440} h={520} z={6}>
      <Bezel bg="linear-gradient(155deg,#49331f,#1d1b20 52%,#0b1424)">
        <div
          dir="rtl"
          className="absolute inset-x-0 top-5 text-center"
          style={{ transform: "translateZ(28px)" }}
        >
          <span className="text-[18px] font-black text-amber-100">
            میز مطالعه
          </span>
          <p className="mt-1 text-[10px] text-white/60">STUDY DESK</p>
        </div>
        <div
          className="absolute inset-x-0 bottom-0"
          style={{ top: 62, transform: "translateZ(20px)" }}
        >
          <TableScene />
        </div>
      </Bezel>
    </At>
    <At x={rx(0, 170)} y={HH - 250} w={170} h={250}>
      <Plant side="right" />
    </At>
  </Fragment>,

  /* ۸) آسانسور */
  <Wall6 key="wall-elevator" />,
];

/* ═════════════ کامپوننت اصلی ═════════════ */
export default function Hallway() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const secEls = useRef<(HTMLDivElement | null)[]>([]);
  const dimEls = useRef<(HTMLSpanElement | null)[]>([]);
  const dotEls = useRef<(HTMLSpanElement | null)[]>([]);
  const dragged = useRef(false);
  const locked = useRef(false); // وقتی کتاب بازه، حرکت راهرو قفله

  const onBookChange = useCallback((v: boolean) => {
    locked.current = v;
  }, []);

  useIso(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const world = worldRef.current;
    if (!root || !stage || !world) return;

    const hint = hintRef.current;
    const secs = secEls.current;
    const dims = dimEls.current;
    const dots = dotEls.current;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const smooth = reduce ? 18 : 6;

    let vw = 1;
    let vh = 1;
    let P = 900;
    let posT = 0;
    let posC = 0;
    let yawT = 0;
    let yawC = 0;
    let raf = 0;
    let running = false;
    let last = 0;
    let idleT = 0;
    let lockUntil = 0;
    let gStart: number | null = null;
    let activeDot = -1;
    let hintV = -1;
    const visQ = new Int8Array(N).fill(-1);
    const dimQ = new Int16Array(N).fill(-1);

    const apply = () => {
      const phi = -posC * STEP + yawC * YAW_MAX;
      world.style.transform = `translate3d(0,0,${P.toFixed(1)}px) rotateY(${phi.toFixed(3)}deg)`;

      for (let i = 0; i < N; i++) {
        const rel = (((((i - posC) * STEP + 540) % 360) + 360) % 360) - 180;
        const a = Math.abs(rel);

        const v = a <= VIS_ANGLE ? 1 : 0;
        if (visQ[i] !== v) {
          visQ[i] = v;
          const el = secs[i];
          if (el) el.style.visibility = v ? "visible" : "hidden";
        }

        const q = Math.round(Math.pow(clamp(a / 80), 1.3) * 0.75 * 40);
        if (dimQ[i] !== q) {
          dimQ[i] = q;
          const el = dims[i];
          if (el) el.style.opacity = String(q / 40);
        }
      }

      const ai = Math.round(posC);
      if (ai !== activeDot) {
        activeDot = ai;
        for (let i = 0; i < N; i++) {
          const el = dots[i];
          if (!el) continue;
          el.style.transform = i === ai ? "scale(1.7)" : "scale(1)";
          el.style.background = i === ai ? SKY : "rgba(255,255,255,.35)";
        }
      }

      const hv = posC < 0.25 ? 1 : 0;
      if (hint && hintV !== hv) {
        hintV = hv;
        hint.style.opacity = String(hv);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      posC += (posT - posC) * (1 - Math.exp(-dt * smooth));
      yawC += (yawT - yawC) * (1 - Math.exp(-dt * 5));

      if (Math.abs(posT - posC) < 0.0006 && Math.abs(yawT - yawC) < 0.0005) {
        posC = posT;
        yawC = yawT;
        apply();
        running = false;
        return;
      }
      apply();
      raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const measure = () => {
      vw = root.clientWidth || 1;
      vh = root.clientHeight || 1;
      let k = Math.min((vh * 0.85) / 540, (vw * 0.92) / 440);
      if (vw > vh) k = Math.min(k, (vw * 0.8) / WW);
      if (vw <= 640) k *= 0.92;
      k = clamp(k, 0.22, 2);
      P = k * R;
      stage.style.perspective = `${P}px`;
      visQ.fill(-1);
      dimQ.fill(-1);
      activeDot = -1;
      hintV = -1;
      apply();
    };

    /* ───── حرکت بین دیوارها ───── */
    const settle = () => {
      const g = gStart ?? Math.round(posT);
      const net = posT - g;
      let n = Math.round(net + Math.sign(net) * 0.35);
      if (n === 0 && Math.abs(net) > 0.06) n = Math.sign(net);
      posT = clamp(g + n, 0, N - 1);
      gStart = null;
      lockUntil = performance.now() + 450;
      wake();
    };

    const nudge = (dp: number) => {
      if (gStart === null) gStart = Math.round(posT);
      posT = clamp(posT + dp, 0, N - 1);
      window.clearTimeout(idleT);
      idleT = window.setTimeout(settle, SNAP_DELAY);
      wake();
    };

    const step = (d: number) => {
      window.clearTimeout(idleT);
      gStart = null;
      posT = clamp(Math.round(posT) + d, 0, N - 1);
      wake();
    };

    /* ───── ورودی‌ها ───── */
    const onWheel = (e: WheelEvent) => {
      if (locked.current) return;
      e.preventDefault();
      if (performance.now() < lockUntil) return;
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? vh : 1;
      nudge(clamp((e.deltaY * unit) / WHEEL_UNIT, -0.5, 0.5));
    };

    let down = false;
    let sx = 0;
    let sy = 0;
    let lx = 0;
    let ly = 0;

    const onDown = (e: PointerEvent) => {
      if (locked.current) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      down = true;
      dragged.current = false;
      sx = lx = e.clientX;
      sy = ly = e.clientY;
    };

    const onMove = (e: PointerEvent) => {
      if (locked.current) return;
      if (e.pointerType === "mouse" && !down) {
        yawT = clamp((e.clientX / vw) * 2 - 1, -1, 1);
        wake();
        return;
      }
      if (!down) return;
      if (!dragged.current && Math.hypot(e.clientX - sx, e.clientY - sy) > 8)
        dragged.current = true;
      if (dragged.current) {
        const unit = clamp(Math.min(vw, vh) * 0.9, 300, 650);
        nudge((e.clientX - lx - (e.clientY - ly)) / unit);
      }
      lx = e.clientX;
      ly = e.clientY;
    };

    const onUp = () => {
      if (!down) return;
      down = false;
      if (dragged.current) {
        window.clearTimeout(idleT);
        settle();
      }
    };

    const onLeave = () => {
      yawT = 0;
      wake();
    };

    const onKey = (e: KeyboardEvent) => {
      if (locked.current) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select")) return;
      const interactive = !!el?.closest("a, button, [role='button']");
      switch (e.key) {
        case "ArrowDown":
        case "ArrowRight":
        case "PageDown":
          e.preventDefault();
          step(1);
          break;
        case "ArrowUp":
        case "ArrowLeft":
        case "PageUp":
          e.preventDefault();
          step(-1);
          break;
        case " ":
          if (interactive) return;
          e.preventDefault();
          step(e.shiftKey ? -1 : 1);
          break;
        case "Home":
          e.preventDefault();
          step(-N);
          break;
        case "End":
          e.preventDefault();
          step(N);
          break;
      }
    };

    measure();
    const ro = new ResizeObserver(() => {
      measure();
      wake();
    });
    ro.observe(root);

    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey);
    window.addEventListener("blur", onLeave);
    document.documentElement.addEventListener("mouseleave", onLeave);

    const fadeIn = requestAnimationFrame(() => {
      root.style.opacity = "1";
    });

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(fadeIn);
      window.clearTimeout(idleT);
      ro.disconnect();
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const flatH = R - HOLE;

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label="راهرو دانشگاه"
      className="absolute inset-0 touch-none select-none overflow-hidden overscroll-none bg-black"
      style={{ opacity: 0, transition: "opacity .8s ease" }}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        if (dragged.current) {
          e.preventDefault();
          e.stopPropagation();
          dragged.current = false;
        }
      }}
    >
      <style>{`
        @keyframes hw-ring { 0% { transform: scale(1); opacity: .7; } 100% { transform: scale(2.4); opacity: 0; } }
        @keyframes hw-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes hw-book-in {
          from { opacity: 0; transform: translateY(70px) scale(.55) rotateX(40deg); }
          to   { opacity: 1; transform: none; }
        }
        @keyframes hw-cover { from { transform: rotateY(0deg); } to { transform: rotateY(-168deg); } }
        @keyframes hw-lamp-swing {
          0% { transform: rotate(0deg); }
          18% { transform: rotate(11deg); }
          38% { transform: rotate(-8deg); }
          58% { transform: rotate(5deg); }
          78% { transform: rotate(-2.5deg); }
          100% { transform: rotate(0deg); }
        }
        .hw-lamp-swing { animation: hw-lamp-swing 850ms cubic-bezier(.35,.05,.25,1) both; }
        @keyframes hw-lamp-pull {
          0% { transform: rotate(0deg); }
          22% { transform: rotate(13deg); }
          48% { transform: rotate(-9deg); }
          72% { transform: rotate(5deg); }
          100% { transform: rotate(0deg); }
        }
        .hw-lamp-pull { animation: hw-lamp-pull 720ms ease-out both; }
        .hw-plant { transform: scale(.22); transform-origin: 50% 100%; }
        @media (max-width: 640px) { .hw-plant { transform: scale(.18); } }
        @media (max-width: 380px) { .hw-plant { transform: scale(.15); } }
        @media (prefers-reduced-motion: reduce) {
          .hw-ring { animation: none !important; opacity: 0 !important; }
          .hw-pop, .hw-cover { animation-duration: .01s !important; animation-delay: 0s !important; }
        }
      `}</style>

      {/* ───── صحنه‌ی سه‌بعدی: دوربین وسط حلقه، دنیا دور اون می‌چرخه ───── */}
      <div
        ref={stageRef}
        className="absolute inset-0"
        style={{ perspective: 900 }}
      >
        <div
          ref={worldRef}
          className="absolute left-1/2 top-1/2 h-0 w-0"
          style={{ ...P3D, willChange: "transform" }}
        >
          {WALLS.map((content, i) => (
            <div
              key={i}
              ref={(el) => {
                secEls.current[i] = el;
              }}
              className="absolute left-0 top-0 h-0 w-0"
              style={{
                ...P3D,
                visibility: "hidden",
                transform: `rotateY(${i * STEP}deg)`,
              }}
            >
              {/* دیوار */}
              <div
                className="absolute"
                style={{
                  ...P3D,
                  left: -WW / 2,
                  top: -HH / 2,
                  width: WW,
                  height: HH,
                  transform: `translateZ(${-R}px)`,
                  background: WALL_BG,
                }}
              >
                <span
                  ref={(el) => {
                    dimEls.current[i] = el;
                  }}
                  className="pointer-events-none absolute inset-0 bg-black"
                  style={{ opacity: 0 }}
                />
                {content}
                <At x={WW - PILLAR} y={0} w={PILLAR} h={HH}>
                  <Pillar />
                </At>
              </div>

              {/* کف */}
              <div
                className="absolute"
                style={{
                  left: -WW / 2,
                  top: -flatH / 2,
                  width: WW,
                  height: flatH,
                  transform: `translate3d(0, ${HH / 2}px, ${-(R + HOLE) / 2}px) rotateX(90deg)`,
                  clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                  background: FLOOR_BG,
                }}
              />

              {/* سقف */}
              <div
                className="absolute"
                style={{
                  left: -WW / 2,
                  top: -flatH / 2,
                  width: WW,
                  height: flatH,
                  transform: `translate3d(0, ${-HH / 2}px, ${-(R + HOLE) / 2}px) rotateX(-90deg)`,
                  clipPath: "polygon(50% 0, 100% 100%, 0 100%)",
                  background: CEIL_BG,
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* وینیت */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,.65) 100%)",
        }}
      />

      {/* نقطه‌های پیشرفت */}
      <div className="pointer-events-none absolute right-2 top-1/2 flex -translate-y-1/2 flex-col gap-2 sm:right-3">
        {WALLS.map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              dotEls.current[i] = el;
            }}
            className="block h-1 w-1 rounded-full transition-[transform,background] duration-300 sm:h-1.5 sm:w-1.5"
            style={{ background: "rgba(255,255,255,.35)" }}
          />
        ))}
      </div>

      {/* راهنمای اسکرول (فقط آیکون) */}
      <div
        ref={hintRef}
        className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center transition-opacity duration-500"
      >
        <span className="grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-black/40 text-white">
          <TbChevronsDown className="h-5 w-5 animate-bounce motion-reduce:animate-none" />
        </span>
      </div>

      {/* کتاب */}
      <BookReader onOpenChange={onBookChange} />
    </div>
  );
}
