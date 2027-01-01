"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BookOpen, Info, Loader2 } from "lucide-react";

import PathForm, { type PathFormHandle } from "../_components/PathForm";

export default function CreatePathPage() {
  const router = useRouter();
  const formRef = useRef<PathFormHandle>(null);
  const [formHasChanges, setFormHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await formRef.current?.save();
      router.push("/admin/paths");
      router.refresh();
    } catch {
      // خطا توسط PathForm نمایش داده می‌شه
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {" "}
      {/* دکمه بازگشت + عنوان */}
      <header className="flex items-center gap-3">
        <Link
          href="/admin/paths"
          aria-label="بازگشت به مسیرها"
          className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-navy text-white/80 transition hover:border-blue hover:text-white"
        >
          <ArrowRight size={18} />
        </Link>

        <h1 className="text-lg font-bold text-white sm:text-xl">مسیر جدید</h1>
      </header>
      <PathForm ref={formRef} onChangesChange={setFormHasChanges} />
      {/* بخش راهنما — بعد از ایجاد می‌تونی دوره‌ها رو وصل کنی */}
      <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:p-5 lg:p-6">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue/15 text-sky">
            <BookOpen size={18} />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-white">
              اتصال دوره‌ها به مسیر
            </h2>
            <p className="mt-1 text-xs leading-6 text-muted">
              بعد از ایجاد مسیر، می‌توانید دوره‌ها را به مسیر مورد نظر متصل
              کنید.
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue/20 bg-blue/[0.05] px-3 py-2.5 text-xs leading-6 text-sky/90">
          <Info size={14} className="mt-1 shrink-0" />
          <p>
            برای اتصال دوره‌ها، پس از ایجاد مسیر، به صفحه جزئیات یا ویرایش مسیر
            بروید و از بخش «دوره‌های مسیر» استفاده کنید.
          </p>
        </div>
      </section>
      {/* نوار پایین — همیشه نمایش داده می‌شه (چون مسیر جدید همیشه «تغییرات ذخیره نشده» داره) */}
      {formHasChanges && (
        <div className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-0 right-0 z-40 mx-auto w-full px-4 sm:left-6 sm:right-auto sm:max-w-6xl sm:px-0 lg:left-8">
          <div className="flex items-center gap-2 rounded-2xl border border-border bg-navy/95 p-2.5 shadow-[0_10px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
            <div className="flex min-w-0 flex-1 items-center gap-2 pr-2">
              <span className="size-2 shrink-0 rounded-full bg-amber-400" />
              <span className="truncate text-xs text-white/80 sm:text-sm">
                تغییرات ذخیره نشده
              </span>
            </div>

            <Link
              href="/admin/paths"
              className="hidden h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl px-5 text-sm text-white/60 transition hover:bg-white/10 hover:text-white sm:flex"
            >
              انصراف
            </Link>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue px-6 text-sm font-semibold text-white transition hover:bg-blue/85 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 size={17} className="animate-spin" />}
              {saving ? "در حال ذخیره..." : "ایجاد مسیر"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
