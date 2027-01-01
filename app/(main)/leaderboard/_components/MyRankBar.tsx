import { HiOutlineArrowUp } from "react-icons/hi2";
import { useEffect, useState } from "react";
import type { LeaderboardUser } from "../_types/leaderboard";
import Avatar from "./Avatar";

interface MyRankBarProps {
  user?: LeaderboardUser;
  rank?: number;
  loading: boolean;
  failed: boolean;
  onLocate: () => void;
}

export default function MyRankBar({
  user,
  rank,
  loading,
  failed,
  onLocate,
}: MyRankBarProps) {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* دکمه بازگشت به بالای صفحه */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="بازگشت به بالای صفحه"
          title="رفتن به بالای صفحه"
          className="
            fixed bottom-4 left-4 z-40
            flex h-12 w-12 items-center justify-center
            rounded-2xl border border-border
            bg-navy/90 text-foreground
            shadow-[0_15px_40px_rgba(0,0,0,0.35)]
            backdrop-blur-xl
            transition-all duration-300
            hover:border-blue/50 hover:bg-navy hover:text-blue
            active:scale-90
            sm:bottom-6 sm:left-6
          "
        >
          <HiOutlineArrowUp className="h-5 w-5" />
        </button>
      )}

      {/* نوار رتبه فقط برای کاربران واردشده */}
      {user && (
        <button
          type="button"
          onClick={onLocate}
          disabled={loading || failed}
          aria-label={loading ? "در حال محاسبه رتبه شما" : `رتبه شما ${rank}`}
          className="
            fixed bottom-4 right-4 z-40
            flex items-center gap-3
            rounded-2xl border border-blue/30
            bg-navy/90 pl-3 pr-2 py-2
            shadow-[0_15px_40px_rgba(0,0,0,0.45)]
            backdrop-blur-xl
            transition-all duration-300
            hover:border-blue/50 hover:bg-navy
            active:scale-95
            disabled:cursor-wait disabled:opacity-80
            sm:bottom-6 sm:pl-4 sm:pr-2.5 sm:py-2.5
          "
        >
          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-blue/60 sm:h-10 sm:w-10">
            <Avatar src={user.avatarUrl} name={user.name} />
          </div>

          <div className="flex flex-col items-start text-right">
            <span className="text-[10px] font-medium text-muted">
              رتبه‌ی شما
            </span>

            <span
              role="status"
              className="text-sm font-extrabold text-foreground"
            >
              {loading
                ? ". . ."
                : failed
                  ? "محاسبه ناموفق بود"
                  : `رتبه ${rank}`}
            </span>
          </div>

          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue/15 text-blue sm:h-8 sm:w-8">
            {loading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue/30 border-t-blue" />
            ) : (
              <HiOutlineArrowUp className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            )}
          </span>
        </button>
      )}
    </>
  );
}
