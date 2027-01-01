"use client";

import Link from "next/link";
import { FiArrowRight, FiHeadphones } from "react-icons/fi";
import { SUPPORT_INFO } from "../_constants/support.constants";
import type { ConnectionStatus } from "../_types/support.types";

interface SupportHeaderProps {
  status: ConnectionStatus;
  hasError: boolean;
}

const STATUS_TEXT: Record<ConnectionStatus, string> = {
  connecting: "در حال اتصال...",
  connected: SUPPORT_INFO.status,
  disconnected: "اتصال قطع شد",
  unauthorized: "لطفاً دوباره وارد حساب شو",
};

export default function SupportHeader({
  status,
  hasError,
}: SupportHeaderProps) {
  const failed = hasError && status === "connected";

  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-navy-dark/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-4xl items-center gap-3 px-4">
        <Link
          href="/"
          aria-label="بازگشت به خانه"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted transition-all duration-200 hover:bg-navy hover:text-white active:scale-95"
        >
          <FiArrowRight size={21} />
        </Link>

        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue shadow-lg shadow-blue/20">
            <FiHeadphones size={21} className="text-white" />
            <span
              className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-navy-dark ${
                status === "connected" && !failed ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-semibold text-white">
              {SUPPORT_INFO.name}
            </h1>
            <p className="mt-0.5 truncate text-xs text-muted" role="status">
              {failed ? "در دسترس نیست" : STATUS_TEXT[status]}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
