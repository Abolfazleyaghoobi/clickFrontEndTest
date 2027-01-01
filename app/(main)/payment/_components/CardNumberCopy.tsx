"use client";

import { useEffect, useState } from "react";
import { LuCheck, LuCopy, LuLoader } from "react-icons/lu";
import { formatCard } from "../_utils/steps";

interface BankCard {
  id: string;
  name: string;
  card_number: string;
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100/api"
).replace(/\/+$/, "");

export default function CardNumberCopy() {
  const [cards, setCards] = useState<BankCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCards() {
      try {
        const response = await fetch(`${API_BASE_URL}/card`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`دریافت کارت‌ها ناموفق بود (${response.status}).`);
        }

        const result: unknown = await response.json();

        const payload =
          result && typeof result === "object" && "data" in result
            ? (result as { data?: unknown }).data
            : null;

        if (
          !Array.isArray(payload) ||
          !payload.every(
            (card) =>
              card &&
              typeof card.id === "string" &&
              typeof card.name === "string" &&
              typeof card.card_number === "string",
          )
        ) {
          throw new Error("ساختار اطلاعات کارت‌های بانکی معتبر نیست.");
        }

        setCards(payload as BankCard[]);
        setError("");
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "دریافت کارت‌های بانکی انجام نشد.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadCards();

    return () => controller.abort();
  }, []);

  async function copy(card: BankCard) {
    try {
      await navigator.clipboard.writeText(card.card_number);
    } catch {
      const el = document.createElement("textarea");
      el.value = card.card_number;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }

    setCopiedId(card.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-white/[0.03] p-5 text-sm text-muted">
        <LuLoader className="animate-spin" />
        در حال دریافت شماره کارت‌ها...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-4 text-center text-sm text-red-400">
        {error}
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-white/[0.03] p-4 text-center text-sm text-muted">
        در حال حاضر کارت بانکی‌ای ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {cards.map((card) => {
        const copied = copiedId === card.id;

        return (
          <div
            key={card.id}
            className="rounded-2xl border border-border bg-white/[0.03] p-4"
          >
            <p className="text-xs text-muted">
              شماره کارت · {card.name}
            </p>

            <p
              dir="ltr"
              className="mt-2 text-center font-mono text-xl font-bold tracking-widest text-foreground sm:text-2xl"
            >
              {formatCard(card.card_number)}
            </p>

            <button
              type="button"
              onClick={() => void copy(card)}
              className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
                copied
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-blue/15 text-blue hover:bg-blue/25"
              }`}
            >
              {copied ? (
                <>
                  <LuCheck /> کپی شد
                </>
              ) : (
                <>
                  <LuCopy /> کپی شماره کارت
                </>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
