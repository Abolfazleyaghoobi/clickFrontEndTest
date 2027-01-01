/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useMemo, useState } from "react";
import { LuImagePlus, LuTrash2 } from "react-icons/lu";
import { MAX_RECEIPT_SIZE_MB } from "../_constants/steps";
import { formatNumber, getReceiptError } from "../_utils/steps";

interface Props {
  file: File | null;
  onChange: (file: File | null) => void;
}

export default function ReceiptUpload({ file, onChange }: Props) {
  const [error, setError] = useState<string | null>(null);
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  function pick(selected?: File) {
    if (!selected) return;
    const problem = getReceiptError(selected);
    setError(problem);
    if (!problem) onChange(selected);
  }

  return (
    <div>
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border border-dashed border-border bg-white/[0.015] p-4 text-center transition hover:border-blue/50">
        {previewUrl ? (
          <img src={previewUrl} alt="رسید پرداخت" className="max-h-56 rounded-xl object-contain" />
        ) : (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue/15 text-2xl text-blue"><LuImagePlus /></span>
            <span className="text-sm font-semibold text-foreground">آپلود عکس رسید</span>
            <span className="text-xs text-muted">حداکثر {formatNumber(MAX_RECEIPT_SIZE_MB)} مگابایت</span>
          </>
        )}
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
      </label>
      {file && (
        <button type="button" onClick={() => onChange(null)} className="mt-2 text-xs font-semibold text-muted hover:text-foreground">
          <span className="inline-flex items-center gap-1"><LuTrash2 /> حذف و انتخاب عکس دیگر</span>
        </button>
      )}
      {error && <p role="alert" className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  );
}
