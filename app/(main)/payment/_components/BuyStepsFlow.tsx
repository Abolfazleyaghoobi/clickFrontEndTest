"use client";

import { useState } from "react";
import { useIsLoggedIn } from "../_hooks/useIsLoggedIn";
import type { PurchasePhase } from "../_types/steps";
import { getCountError } from "../_utils/steps";
import LoginRequired from "./LoginRequired";
import PaymentPanel from "./PaymentPanel";
import PurchaseSuccess from "./PurchaseSuccess";
import StepBalanceCards from "./StepBalanceCards";
import StepCountPicker from "./StepCountPicker";
import TransactionHistory from "./TransactionHistory";

export default function BuyStepsFlow() {
  const isLoggedIn = useIsLoggedIn();
  const [phase, setPhase] = useState<PurchasePhase>("select");
  const [value, setValue] = useState("");
  const count = value ? Number(value) : null;

  if (isLoggedIn === undefined) {
    return (
      <div
        role="status"
        aria-label="در حال بررسی"
        className="h-64 animate-pulse rounded-3xl border border-border bg-white/[0.02]"
      />
    );
  }

  if (!isLoggedIn) return <LoginRequired />;

  return (
    <div className="flex flex-col gap-6">
      <StepBalanceCards />

      {phase === "select" && (
        <StepCountPicker
          value={value}
          onChange={setValue}
          onSubmit={() =>
            !getCountError(count) && setPhase("pay")
          }
        />
      )}

      {phase === "pay" && count !== null && (
        <PaymentPanel
          count={count}
          onBack={() => setPhase("select")}
          onDone={() => setPhase("done")}
        />
      )}

      {phase === "done" && (
        <PurchaseSuccess
          onReset={() => {
            setValue("");
            setPhase("select");
          }}
        />
      )}

      <TransactionHistory refreshKey={phase === "done" ? 1 : 0} />
    </div>
  );
}
