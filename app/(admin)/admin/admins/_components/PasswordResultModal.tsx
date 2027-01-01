"use client";

import { useState } from "react";
import { LuCheck, LuCopy } from "react-icons/lu";
import Modal from "./Modal";

interface Props {
  title: string;
  name: string;
  password: string;
  onClose: () => void;
}

export default function PasswordResultModal({
  title,
  name,
  password,
  onClose,
}: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard در برخی مرورگرها/HTTP در دسترس نیست
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm leading-7 text-muted">
          کد ورود «{name}» این است. آن را همین حالا برای او بفرستید.
        </p>

        <div className="flex items-center gap-2 rounded-2xl border border-violet-400/30 bg-violet-500/10 p-3">
          <span
            dir="ltr"
            className="min-w-0 flex-1 select-all truncate text-center font-mono text-2xl font-black tracking-[6px] text-violet-700 dark:text-violet-300"
          >
            {password}
          </span>
          <button
            type="button"
            onClick={copy}
            aria-label="کپی کد"
            className={`inline-flex size-11 shrink-0 touch-manipulation items-center justify-center rounded-xl transition hover:bg-black/5 dark:hover:bg-white/10 ${
              copied ? "text-emerald-500" : "text-muted hover:text-foreground"
            }`}
          >
            {copied ? <LuCheck className="size-5" /> : <LuCopy className="size-5" />}
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-12 w-full touch-manipulation items-center justify-center rounded-xl bg-blue text-sm font-bold text-white transition hover:opacity-90"
        >
          متوجه شدم
        </button>
      </div>
    </Modal>
  );
}
