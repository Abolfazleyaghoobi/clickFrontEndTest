"use client";

import { useState, type FormEvent } from "react";
import {
  UserRound,
  LockKeyhole,
  Headset,
  Pencil,
  X,
  Save,
  AtSign,
} from "lucide-react";

type EditableProfile = {
  name: string;
  username: string;
  bio: string;
  avatarUrl: string;
};

type ProfileSettingsProps = {
  profile: EditableProfile;
  onSave: (profile: EditableProfile) => void;
};

export default function ProfileSettings({
  profile,
  onSave,
}: ProfileSettingsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<EditableProfile>(profile);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const name = form.name.trim();
    const username = form.username.trim().replace(/^@/, "");
    const bio = form.bio.trim();

    if (!name || !username) {
      setError("نام و نام کاربری نمی‌توانند خالی باشند.");
      return;
    }

    if (!/^[a-zA-Z0-9_.]{3,24}$/.test(username)) {
      setError(
        "نام کاربری باید ۳ تا ۲۴ کاراکتر و شامل حروف انگلیسی، عدد، نقطه یا زیرخط باشد.",
      );
      return;
    }

    onSave({
      ...form,
      name,
      username,
      bio,
    });

    setIsOpen(false);
  }

  function openEditor() {
    setForm(profile);
    setError("");
    setIsOpen(true);
  }

  return (
    <>
      <section className="rounded-2xl border border-white/10 bg-[#0d0d0d] p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
            <UserRound size={21} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-white">تنظیمات پروفایل</h2>
            <p className="mt-1 text-sm text-white/50">
              اطلاعات حساب و مشخصات نمایشی خود را مدیریت کن.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openEditor}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-500"
        >
          <Pencil size={16} />
          ویرایش اطلاعات پروفایل
        </button>

        <div className="my-5 border-t border-white/10" />

        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
            <LockKeyhole size={21} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-medium text-white">تغییر رمز عبور</h3>

            <p className="mt-2 text-sm leading-6 text-white/55">
              برای تغییر رمز عبور، با پشتیبانی ارتباط بگیر. پس از تأیید مالکیت
              حساب، درخواستت بررسی می‌شود.
            </p>

            <a
              href="/support"
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-white transition hover:border-blue-500/50 hover:bg-blue-500/10"
            >
              <Headset size={16} />
              ارتباط با پشتیبانی
            </a>
          </div>
        </div>
      </section>

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-editor-title"
            dir="rtl"
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#101010] p-5 shadow-2xl sm:p-6"
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2
                  id="profile-editor-title"
                  className="text-lg font-bold text-white"
                >
                  ویرایش پروفایل
                </h2>
                <p className="mt-1 text-sm text-white/50">
                  اطلاعات نمایشی حسابت را تغییر بده.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="بستن"
                className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-2 block text-sm text-white/80"
                >
                  نام نمایشی
                </label>

                <input
                  id="profile-name"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  maxLength={60}
                  required
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-blue-500"
                  placeholder="نام شما"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-username"
                  className="mb-2 flex items-center gap-2 text-sm text-white/80"
                >
                  <AtSign size={16} />
                  نام کاربری
                </label>

                <input
                  id="profile-username"
                  value={form.username}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      username: event.target.value.replace(/^@/, ""),
                    })
                  }
                  maxLength={24}
                  minLength={3}
                  required
                  dir="ltr"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left text-white outline-none transition placeholder:text-white/30 focus:border-blue-500"
                  placeholder="username"
                />

                <p className="mt-2 text-xs leading-5 text-white/40">
                  نام کاربری باید یکتا باشد. بررسی یکتا بودن آن پس از اتصال
                  بک‌اند انجام می‌شود.
                </p>
              </div>

              <div>
                <label
                  htmlFor="profile-bio"
                  className="mb-2 block text-sm text-white/80"
                >
                  درباره من
                </label>

                <textarea
                  id="profile-bio"
                  value={form.bio}
                  onChange={(event) =>
                    setForm({ ...form, bio: event.target.value })
                  }
                  maxLength={300}
                  rows={4}
                  className="w-full resize-y rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-blue-500"
                  placeholder="کمی درباره خودت بنویس..."
                />

                <p className="mt-1 text-left text-xs text-white/40">
                  {form.bio.length}/300
                </p>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm leading-6 text-red-400"
                >
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/70 transition hover:bg-white/5"
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-500"
                >
                  <Save size={16} />
                  ذخیره تغییرات
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
