"use client";

import { useEffect, useState } from "react";
import { fetchBanInfo } from "../_services/users.service";
import type { BanDetails, User } from "../_types/user.types";
import { displayName, formatDate } from "../_utils/users";
import ModalShell from "./ModalShell";

type Props = {
  user: User;
  onClose: () => void;
};

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; details: BanDetails };

export default function BanInfoModal({ user, onClose }: Props) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    fetchBanInfo(user.id, controller.signal)
      .then((details) => {
        if (controller.signal.aborted) return;
        setState({ status: "ready", details });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          message:
            err instanceof Error
              ? err.message
              : "دریافت جزئیات مسدودیت ناموفق بود.",
        });
      });

    return () => controller.abort();
  }, [user.id]);

  return (
    <ModalShell title="جزئیات مسدودیت" onClose={onClose}>
      {state.status === "loading" && (
        <div role="status" className="space-y-3">
          <div className="h-5 w-1/2 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="h-20 animate-pulse rounded-xl bg-white/[0.06]" />
          <div className="h-5 w-2/3 animate-pulse rounded-lg bg-white/[0.06]" />
        </div>
      )}

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-xl border border-red-400/25 bg-red-500/[0.06] p-3 text-xs leading-6 text-red-300"
        >
          {state.message}
        </p>
      )}

      {state.status === "ready" && (
        <div className="space-y-3 text-sm">
          <p className="font-bold">{displayName(user)}</p>

          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
            <p className="text-[11px] text-white/40">دلیل مسدودیت</p>
            <p className="mt-1.5 whitespace-pre-wrap break-words leading-7 text-white/85">
              {state.details.ban.message || "بدون دلیل ثبت‌شده"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="text-[11px] text-white/40">مسدودکننده</p>
              <p
                dir="ltr"
                className="mt-1.5 truncate text-right text-xs font-semibold tabular-nums text-white/85"
              >
                {state.details.adminPhone ??
                  (state.details.ban.adminId === "system"
                    ? "سیستم"
                    : "نامشخص")}
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <p className="text-[11px] text-white/40">تاریخ</p>
              <p className="mt-1.5 text-xs font-semibold text-white/85">
                {formatDate(state.details.ban.created_at)}
              </p>
            </div>
          </div>
        </div>
      )}
    </ModalShell>
  );
}
