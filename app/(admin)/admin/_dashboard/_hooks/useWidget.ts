"use client";

import { useEffect, useState } from "react";
import { ForbiddenError } from "../_services/dashboard.service";

export type WidgetState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error"; message: string }
  | { status: "forbidden" };

export interface Widget<T> {
  state: WidgetState<T>;
  retry: () => void;
  /** در حال بروزرسانی (داده قبلی هنوز نمایش داده می‌شود) */
  refreshing: boolean;
}

type Settled<T> = Exclude<WidgetState<T>, { status: "loading" }>;

/** fetcher باید پایدار باشد (تابع سطح ماژول) */
export function useWidget<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  refreshKey: number,
): Widget<T> {
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    state: Settled<T>;
  } | null>(null);

  const key = `${refreshKey}:${retryCount}`;

  useEffect(() => {
    const controller = new AbortController();

    fetcher(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setResult({ key, state: { status: "ready", data } });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          key,
          state:
            err instanceof ForbiddenError
              ? { status: "forbidden" }
              : {
                  status: "error",
                  message:
                    err instanceof Error
                      ? err.message
                      : "دریافت اطلاعات ناموفق بود.",
                },
        });
      });

    return () => controller.abort();
  }, [key, fetcher]);

  return {
    state: result ? result.state : { status: "loading" },
    retry: () => setRetryCount((c) => c + 1),
    refreshing: result !== null && result.key !== key,
  };
}
