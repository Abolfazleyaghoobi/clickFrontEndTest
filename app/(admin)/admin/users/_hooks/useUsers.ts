"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchBannedUsers, fetchUsers } from "../_services/users.service";
import type { BanRecord, User } from "../_types/user.types";

interface FetchResult {
  key: number;
  users: User[];
  bans: Record<string, BanRecord>;
  error: string | null;
}

export function useUsers() {
  const [requestKey, setRequestKey] = useState(0);
  const [result, setResult] = useState<FetchResult | null>(null);

  const isLoading = result?.key !== requestKey;

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetchUsers(controller.signal),
      // دلیل بن فقط نمایشی است؛ اگر این درخواست خطا بدهد کل صفحه خراب نشود
      fetchBannedUsers(controller.signal).catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") throw err;
        return [] as BanRecord[];
      }),
    ])
      .then(([users, banned]) => {
        if (controller.signal.aborted) return;

        const bans: Record<string, BanRecord> = {};
        for (const b of banned) bans[String(b.userId)] = b;

        setResult({ key: requestKey, users, bans, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          key: requestKey,
          users: [],
          bans: {},
          error:
            err instanceof Error ? err.message : "دریافت کاربران ناموفق بود.",
        });
      });

    return () => controller.abort();
  }, [requestKey]);

  const users = useMemo(
    () =>
      [...(result?.users ?? [])].sort((a, b) => Number(b.id) - Number(a.id)),
    [result],
  );

  const reload = useCallback(() => setRequestKey((k) => k + 1), []);

  /** بعد از بن موفق، بدون دریافت دوباره، کاربر را به‌روز می‌کند */
  const markBanned = useCallback((userId: string, message: string) => {
    setResult((prev) =>
      prev
        ? {
            ...prev,
            users: prev.users.map((u) =>
              String(u.id) === String(userId) ? { ...u, status: "banned" } : u,
            ),
            bans: {
              ...prev.bans,
              [String(userId)]: {
                id: "",
                userId: String(userId),
                message,
                adminId: "",
                created_at: new Date().toISOString(),
              },
            },
          }
        : prev,
    );
  }, []);

  const markUnbanned = useCallback((userId: string) => {
    setResult((prev) => {
      if (!prev) return prev;
      const bans = { ...prev.bans };
      delete bans[String(userId)];

      return {
        ...prev,
        users: prev.users.map((u) =>
          String(u.id) === String(userId) ? { ...u, status: "active" } : u,
        ),
        bans,
      };
    });
  }, []);

  return {
    users,
    bans: result?.bans ?? {},
    isLoading,
    error: isLoading ? null : (result?.error ?? null),
    reload,
    markBanned,
    markUnbanned,
  };
}
