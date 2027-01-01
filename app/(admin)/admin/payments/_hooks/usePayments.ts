"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchAllTransactions } from "../_services/payments.service";
import type { AdminTransaction } from "../_types/payment.types";

interface FetchResult {
  key: number;
  data: AdminTransaction[];
  error: string | null;
}

export function usePayments() {
  const [requestKey, setRequestKey] = useState(0);
  const [result, setResult] = useState<FetchResult | null>(null);

  const isLoading = result?.key !== requestKey;

  useEffect(() => {
    const controller = new AbortController();

    fetchAllTransactions(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setResult({ key: requestKey, data, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          key: requestKey,
          data: [],
          error:
            err instanceof Error ? err.message : "دریافت تراکنش‌ها ناموفق بود.",
        });
      });

    return () => controller.abort();
  }, [requestKey]);

  const transactions = useMemo(
    () =>
      [...(result?.data ?? [])].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      ),
    [result],
  );

  const reload = useCallback(() => setRequestKey((k) => k + 1), []);

  /** بعد از تأیید یا رد، بدون دریافت دوباره، همان ردیف را به‌روز می‌کند */
  const patchTransaction = useCallback(
    (id: string, patch: Partial<AdminTransaction>) => {
      setResult((prev) =>
        prev
          ? {
              ...prev,
              data: prev.data.map((item) =>
                String(item.id) === String(id) ? { ...item, ...patch } : item,
              ),
            }
          : prev,
      );
    },
    [],
  );

  return {
    transactions,
    isLoading,
    error: isLoading ? null : (result?.error ?? null),
    reload,
    patchTransaction,
  };
}
