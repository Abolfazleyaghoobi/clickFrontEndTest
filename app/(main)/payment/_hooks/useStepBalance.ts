import { useEffect, useState } from "react";
import { fetchStepBalance } from "../_services/steps";
import type { StepBalance } from "../_types/steps";

export function useStepBalance(enabled = true) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    attempt: number;
    balance: StepBalance | null;
  } | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetchStepBalance(controller.signal)
      .then((balance) => setResult({ attempt, balance }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ attempt, balance: null });
      });
    return () => controller.abort();
  }, [attempt, enabled]);

  const isLoading = enabled && result?.attempt !== attempt;
  return {
    balance: isLoading ? null : (result?.balance ?? null),
    isLoading,
    failed: !isLoading && !!result && !result.balance,
    retry: () => setAttempt((n) => n + 1),
  };
}
