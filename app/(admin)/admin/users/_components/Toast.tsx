"use client";

import { useEffect } from "react";

export default function Toast({
  text,
  onClose,
}: {
  text: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const id = setTimeout(onClose, 3500);
    return () => clearTimeout(id);
  }, [text, onClose]);

  return (
    <div
      role="status"
      className="fixed inset-x-4 z-[70] mx-auto max-w-sm rounded-2xl bg-emerald-600 px-4 py-3 text-center text-sm font-semibold text-white shadow-2xl"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      {text}
    </div>
  );
}
