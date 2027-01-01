"use client";

import { useCallback, useEffect, useState } from "react";
import { createCard, getCards, updateCard } from "../_services/cards.service";
import type { BankCard } from "../_types/card.types";

function formatCardNumber(value: string) {
  return value.replace(/\s/g, "").replace(/(\d{4})(?=\d)/g, "$1 ");
}

export default function CardManagement() {
  const [cards, setCards] = useState<BankCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeVisible, setNoticeVisible] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [cardNumber, setCardNumber] = useState("");

  const loadCards = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError("");

    try {
      const data = await getCards(signal);
      if (!signal?.aborted) setCards(data);
    } catch (err) {
      if (!signal?.aborted) {
        setError(
          err instanceof Error
            ? err.message
            : "دریافت کارت‌های بانکی ناموفق بود.",
        );
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadCards(controller.signal);
    return () => controller.abort();
  }, [loadCards]);

  useEffect(() => {
    if (!notice) return;

    const hideTimer = setTimeout(() => {
      setNoticeVisible(false);
    }, 3000);

    const removeTimer = setTimeout(() => {
      setNotice("");
    }, 3500);

    return () => {
      clearTimeout(hideTimer);
      clearTimeout(removeTimer);
    };
  }, [notice]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setCardNumber("");
  }

  function startEditing(card: BankCard) {
    setEditingId(card.id);
    setName(card.name);
    setCardNumber(card.card_number);
    setNotice("");
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedName = name.trim();
    const normalizedNumber = cardNumber.replace(/\s/g, "");

    if (!normalizedName) {
      setError("نام صاحب کارت را وارد کنید.");
      return;
    }

    if (!/^\d{16}$/.test(normalizedNumber)) {
      setError("شماره کارت باید دقیقاً ۱۶ رقم باشد.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        name: normalizedName,
        card_number: normalizedNumber,
      };

      if (editingId) {
        await updateCard(editingId, payload);
        setNotice("اطلاعات کارت با موفقیت ویرایش شد.");
        setNoticeVisible(true);
      } else {
        await createCard(payload);
        setNotice("کارت جدید با موفقیت ثبت شد.");
        setNoticeVisible(true);
      }

      resetForm();
      await loadCards();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "عملیات انجام نشد.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      dir="rtl"
      className="mb-6 overflow-hidden rounded-xl border border-white/10 bg-[#111827]/70 p-4 shadow-sm sm:p-5"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">
            مدیریت کارت‌های بانکی
          </h2>
          <p className="mt-1 text-xs text-white/45">
            شماره کارت‌های قابل استفاده برای پرداخت کاربران
          </p>
        </div>

        <span className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/60">
          {cards.length} کارت ثبت‌شده
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mb-5 rounded-lg border border-white/10 bg-white/[0.025] p-3 sm:p-4"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-sm font-medium text-white/85">
            {editingId ? "ویرایش کارت" : "افزودن کارت جدید"}
          </h3>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-white/50 transition hover:text-white"
            >
              لغو ویرایش
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs text-white/55">
              نام صاحب کارت
            </span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="مثلاً علی"
              maxLength={100}
              disabled={saving}
              className="h-10 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-blue-500/60 disabled:opacity-50"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs text-white/55">
              شماره کارت
            </span>
            <input
              value={cardNumber}
              onChange={(event) =>
                setCardNumber(
                  event.target.value.replace(/\D/g, "").slice(0, 16),
                )
              }
              placeholder="۱۶ رقم شماره کارت"
              inputMode="numeric"
              maxLength={16}
              disabled={saving}
              className="h-10 w-full rounded-lg border border-white/10 bg-black/30 px-3 text-left text-sm tracking-wider text-white outline-none transition placeholder:text-white/25 focus:border-blue-500/60 disabled:opacity-50"
              dir="ltr"
            />
          </label>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? "در حال ذخیره..."
              : editingId
                ? "ذخیره تغییرات"
                : "ثبت کارت"}
          </button>
        </div>
      </form>

      {error && (
        <div className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/[0.07] px-3 py-2.5 text-xs text-red-300">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadCards()}
            className="shrink-0 underline underline-offset-2"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {notice && (
        <div
          className={`mb-3 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.07] px-3 py-2.5 text-xs text-emerald-300 transition-all duration-500 ease-in-out ${
            noticeVisible
              ? "translate-y-0 opacity-100"
              : "-translate-y-1 opacity-0"
          }`}
        >
          {notice}
        </div>
      )}

      {loading ? (
        <div className="py-6 text-center text-xs text-white/40">
          در حال دریافت کارت‌ها...
        </div>
      ) : cards.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/10 py-7 text-center text-xs text-white/40">
          هنوز کارتی ثبت نشده است.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.id}
              className="rounded-lg border border-white/10 bg-gradient-to-br from-[#1b2434] to-[#11151e] p-4 transition hover:border-white/20"
            >
              <div className="mb-5 flex items-center justify-between gap-2">
                <span className="text-xs text-white/55">
                  {card.name}
                </span>
                <span className="text-[10px] text-white/35">
                  کارت بانکی
                </span>
              </div>

              <div
                dir="ltr"
                className="mb-4 text-center text-base font-medium tracking-[0.12em] text-white"
              >
                {formatCardNumber(card.card_number)}
              </div>

              <div className="flex justify-end border-t border-white/[0.08] pt-3">
                <button
                  type="button"
                  onClick={() => startEditing(card)}
                  className="rounded-md px-3 py-1.5 text-xs text-blue-300 transition hover:bg-blue-500/10 hover:text-blue-200"
                >
                  ویرایش کارت
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
