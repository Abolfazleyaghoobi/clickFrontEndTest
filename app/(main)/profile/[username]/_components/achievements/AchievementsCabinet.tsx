"use client";

import {
  memo,
  useCallback,
  useMemo,
  useState,
  type KeyboardEvent,
} from "react";
import { HiOutlineTrophy } from "react-icons/hi2";
import type { Achievement } from "../../_types/profile";
import AchievementItem from "./AchievementItem";
import CabinetDoor from "./CabinetDoor";

interface AchievementsCabinetProps {
  achievements: Achievement[];
}

function chunkIntoShelves<T>(items: T[], perShelf: number): T[][] {
  const shelves: T[][] = [];

  for (let i = 0; i < items.length; i += perShelf) {
    shelves.push(items.slice(i, i + perShelf));
  }

  return shelves;
}

export default function AchievementsCabinet({
  achievements,
}: AchievementsCabinetProps) {
  const [isOpen, setIsOpen] = useState(false);

  // فقط وقتی لیست achievements عوض بشه دوباره محاسبه می‌شه، نه با هر toggle
  const shelves = useMemo(
    () => chunkIntoShelves(achievements, 3),
    [achievements],
  );

  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle();
      }
    },
    [toggle],
  );

  return (
    <section>
      {/* Section title */}
      <div className="mb-4 flex items-center gap-2">
        <HiOutlineTrophy className="h-5 w-5 text-blue" />

        <h2 className="text-base font-semibold text-foreground">
          کمد افتخارات
        </h2>
      </div>

      {/* Cabinet */}
      <div
        className="
          rounded-2xl
          border border-[#29436f]
          bg-gradient-to-b
          from-[#102b59]
          via-[#0b2147]
          to-[#061632]
          p-3
          shadow-[0_18px_50px_rgba(0,0,0,0.28)]
          sm:p-4
        "
      >
        <div
          role="button"
          tabIndex={0}
          onClick={toggle}
          onKeyDown={handleKeyDown}
          aria-label={isOpen ? "بستن کمد افتخارات" : "باز کردن کمد افتخارات"}
          className="
            relative
            min-h-[390px]
            cursor-pointer
            overflow-hidden
            rounded-xl
            border
            border-[#31517f]
            bg-[#06152f]
            outline-none
            transition-shadow
            duration-500
            [perspective:1400px]
            hover:shadow-[inset_0_0_35px_rgba(56,189,248,0.06)]
            sm:min-h-[460px]
          "
        >
          {/* Inner cabinet */}
          <div className="absolute inset-2 overflow-hidden rounded-lg border border-[#203b67] bg-[#040f23]">
            {/* Top inner shadow */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-10 bg-gradient-to-b from-black/40 to-transparent" />

            {/* Shelves — این بخش دیگه با toggle دوباره رندر نمی‌شه */}
            <ShelvesGrid shelves={shelves} />
          </div>

          {/* Cabinet doors */}
          <CabinetDoor side="left" isOpen={isOpen} />
          <CabinetDoor side="right" isOpen={isOpen} />

          {/* Small cabinet frame */}
          <div className="pointer-events-none absolute inset-0 rounded-xl border border-white/[0.04]" />

          {/* Open state indicator */}
          <div
            className={`
              pointer-events-none
              absolute
              bottom-3
              left-1/2
              z-30
              -translate-x-1/2
              rounded-full
              border
              border-white/10
              bg-black/40
              px-3
              py-1
              text-[10px]
              text-white/50
              backdrop-blur-sm
              transition-all
              duration-500
              ${isOpen ? "opacity-0" : "opacity-100"}
            `}
          >
            برای باز کردن کلیک کن
          </div>
        </div>

        {/* Cabinet base / plinth */}
        <div className="relative mt-1 px-2 sm:px-3" aria-hidden="true">
          {/* Toe-kick / plinth block */}
          <div
            className="
              relative mx-2
              h-4
              rounded-b-md
              border border-t-0 border-[#233f6d]
              bg-gradient-to-b from-[#0d2650] to-[#040f23]
              shadow-[0_10px_20px_rgba(0,0,0,0.35)]
              sm:mx-4 sm:h-5
            "
          >
            <div className="absolute inset-x-3 top-0 h-px bg-white/[0.06]" />
          </div>

          {/* Legs */}
          <div className="flex items-start justify-between px-6 sm:px-10">
            <span className="h-3 w-2 rounded-b-sm bg-gradient-to-b from-[#233f6d] to-[#0a1c3d] sm:h-4 sm:w-2.5" />
            <span className="h-3 w-2 rounded-b-sm bg-gradient-to-b from-[#233f6d] to-[#0a1c3d] sm:h-4 sm:w-2.5" />
          </div>

          {/* Ground shadow */}
          <div className="mx-6 mt-1 h-2 rounded-full bg-black/30 blur-sm sm:mx-10" />
        </div>

        <p className="mt-3 text-center text-xs text-muted">
          {isOpen
            ? "برای بستن دوباره لمس کن"
            : "برای دیدن افتخاراتت، در کمد رو لمس یا کلیک کن"}
        </p>
      </div>
    </section>
  );
}

/**
 * جدا کردن شلف‌ها توی یه کامپوننت memo شده جدا.
 * چون props این کامپوننت (shelves) با toggle کردن isOpen عوض نمی‌شه،
 * React دیگه اصلاً بدنه‌ی این کامپوننت رو (و در نتیجه AchievementItem های داخلش) re-render نمی‌کنه.
 */
interface ShelvesGridProps {
  shelves: Achievement[][];
}

const ShelvesGrid = memo(function ShelvesGrid({ shelves }: ShelvesGridProps) {
  return (
    <div className="h-full overflow-y-auto px-4 py-8 sm:px-8 sm:py-10">
      {shelves.map((shelfItems, index) => (
        <div key={index} className={index !== 0 ? "mt-9" : ""}>
          <div className="grid grid-cols-3 gap-4 pb-5 sm:grid-cols-4 sm:gap-6">
            {shelfItems.map((achievement) => (
              <AchievementItem key={achievement.id} {...achievement} />
            ))}
          </div>

          {/* Shelf */}
          <div className="relative h-[5px] rounded-full bg-[#1c3761] shadow-[0_5px_12px_rgba(0,0,0,0.35)]">
            <div className="absolute inset-x-3 -top-1 h-[2px] rounded-full bg-[#365b8e]/60" />
          </div>
        </div>
      ))}
    </div>
  );
});
