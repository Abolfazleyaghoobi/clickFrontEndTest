"use client";

import { useCallback, useMemo, useState } from "react";
import { FiPlus, FiRefreshCw, FiSearch, FiX } from "react-icons/fi";

import { useAdmins } from "../_hooks/useAdmins";
import { deleteMentor } from "../_services/admins.service";
import type { Mentor } from "../_types/admin.types";
import {
  matchesMentor,
  mentorName,
  roleColor,
} from "../_utils/admins";
import AddAdminModal from "./AddAdminModal";
import AdminCard from "./AdminCard";
import AdminStats from "./AdminStats";
import ChangeRoleModal from "./ChangeRoleModal";
import DeleteAdminModal from "./DeleteAdminModal";
import PasswordResultModal from "./PasswordResultModal";
import ResetPasswordModal from "./ResetPasswordModal";
import Select, { type SelectOption } from "./Select";
import Toast from "./Toast";

type PasswordView = { title: string; name: string; password: string };

export default function AdminsView() {
  const {
    mentors,
    roles,
    users,
    secrets,
    isLoading,
    error,
    reload,
    addLocal,
    setRole,
    setSecret,
    removeLocal,
  } = useAdmins();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [addOpen, setAddOpen] = useState(false);
  const [roleTarget, setRoleTarget] = useState<Mentor | null>(null);
  const [resetTarget, setResetTarget] = useState<Mentor | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Mentor | null>(null);
  const [passwordView, setPasswordView] = useState<PasswordView | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const closeAdd = useCallback(() => setAddOpen(false), []);
  const closeRole = useCallback(() => setRoleTarget(null), []);
  const closeReset = useCallback(() => setResetTarget(null), []);
  const closeDelete = useCallback(() => setDeleteTarget(null), []);
  const closePassword = useCallback(() => setPasswordView(null), []);
  const closeToast = useCallback(() => setToast(null), []);

  /** کاربرانی که هنوز ادمین نیستند و مسدود نشده‌اند */
  const candidates = useMemo(() => {
    const taken = new Set(
      mentors.map((m) => m.user?.id).filter(Boolean) as string[],
    );
    return users.filter(
      (u) => !taken.has(String(u.id)) && u.status !== "banned",
    );
  }, [users, mentors]);

  const filterOptions = useMemo<SelectOption<string>[]>(() => {
    const options: SelectOption<string>[] = [
      { value: "all", label: "همه نقش‌ها", count: mentors.length },
    ];
    for (const role of roles) {
      options.push({
        value: String(role.id),
        label: role.name,
        dotColor: roleColor(role),
        count: mentors.filter((m) => String(m.role?.id) === String(role.id))
          .length,
      });
    }
    const noRole = mentors.filter((m) => !m.role).length;
    if (noRole > 0) {
      options.push({ value: "none", label: "بدون نقش", count: noRole });
    }
    return options;
  }, [roles, mentors]);

  const visible = useMemo(
    () =>
      mentors.filter((m) => {
        const roleOk =
          roleFilter === "all" ||
          (roleFilter === "none"
            ? !m.role
            : String(m.role?.id) === roleFilter);
        return roleOk && matchesMentor(m, search);
      }),
    [mentors, roleFilter, search],
  );

  async function handleRemove(admin: Mentor) {
    await deleteMentor(admin.id);
    removeLocal(admin.id);
    setToast("ادمین حذف شد.");
  }

  return (
    <main dir="rtl" className="space-y-5 pb-10">
      {/* Header */}
      <section className="relative">
        <div className="space-y-3 sm:flex sm:items-center sm:justify-between sm:gap-3 sm:space-y-0">
          <div className="min-w-0">
            <h1 className="text-xl font-black text-foreground sm:text-2xl">
              مدیریت ادمین‌ها
            </h1>
            <p className="mt-1 max-w-xl text-xs leading-6 text-muted sm:text-sm">
              ادمین‌ها را اضافه کنید، نقش و کد ورودشان را مدیریت کنید.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center">
            <button
              type="button"
              onClick={reload}
              disabled={isLoading}
              className="inline-flex h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-black/5 active:bg-black/10 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue dark:hover:bg-white/10 sm:h-11 sm:w-auto sm:text-xs"
            >
              <FiRefreshCw className={isLoading ? "animate-spin" : ""} />
              بروزرسانی
            </button>

            <button
              type="button"
              onClick={() => setAddOpen(true)}
              disabled={isLoading || !!error}
              className="inline-flex h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-blue px-4 text-sm font-bold text-white transition hover:opacity-90 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue/50 sm:h-11 sm:w-auto sm:text-xs"
            >
              <FiPlus />
              افزودن ادمین
            </button>
          </div>
        </div>
      </section>

      {!isLoading && !error && <AdminStats mentors={mentors} />}

      {/* Search + role filter */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <FiSearch
            aria-hidden
            className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی نام کاربری، شماره یا نقش..."
            aria-label="جستجوی ادمین‌ها"
            className="h-11 w-full rounded-xl border border-border bg-transparent pl-10 pr-10 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="پاک کردن جستجو"
              className="absolute left-1.5 top-1/2 flex size-9 -translate-y-1/2 touch-manipulation items-center justify-center rounded-lg text-muted transition hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
            >
              <FiX />
            </button>
          )}
        </div>

        <Select
          label="فیلتر نقش"
          value={roleFilter}
          options={filterOptions}
          onChange={setRoleFilter}
          className="sm:w-52 sm:shrink-0"
        />
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-label="در حال دریافت ادمین‌ها"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-border bg-black/[0.04] dark:bg-white/[0.04]"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-6 text-center"
        >
          <p className="text-sm leading-7 text-rose-600 dark:text-rose-400">
            {error}
          </p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-bold text-blue transition hover:bg-blue/10"
          >
            تلاش دوباره
          </button>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-border bg-black/[0.02] px-4 py-12 text-center dark:bg-white/[0.03]">
          <p className="text-sm font-semibold text-foreground">
            {mentors.length === 0
              ? "هنوز ادمینی اضافه نشده است."
              : "ادمینی با این فیلتر پیدا نشد."}
          </p>
          {mentors.length === 0 && (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-blue transition hover:bg-blue/10"
            >
              <FiPlus />
              افزودن اولین ادمین
            </button>
          )}
        </div>
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((admin) => (
            <AdminCard
              key={admin.id}
              admin={admin}
              secret={secrets[admin.id]}
              onChangeRole={setRoleTarget}
              onResetPassword={setResetTarget}
              onDelete={setDeleteTarget}
            />
          ))}
        </section>
      )}

      {addOpen && (
        <AddAdminModal
          candidates={candidates}
          roles={roles}
          onClose={closeAdd}
          onDone={(mentor, password) => {
            addLocal(mentor, password);
            if (password) {
              setPasswordView({
                title: "ادمین ایجاد شد",
                name: mentorName(mentor),
                password,
              });
            } else {
              setToast("ادمین اضافه شد.");
            }
          }}
        />
      )}

      {roleTarget && (
        <ChangeRoleModal
          admin={roleTarget}
          roles={roles}
          onClose={closeRole}
          onDone={(id, role) => {
            setRole(id, role);
            setToast("نقش ادمین تغییر کرد.");
          }}
        />
      )}

      {resetTarget && (
        <ResetPasswordModal
          admin={resetTarget}
          onClose={closeReset}
          onDone={(admin, password) => {
            setSecret(admin.id, password);
            setPasswordView({
              title: "کد ورود جدید",
              name: mentorName(admin),
              password,
            });
          }}
        />
      )}

      {deleteTarget && (
        <DeleteAdminModal
          admin={deleteTarget}
          onConfirm={() => handleRemove(deleteTarget)}
          onClose={closeDelete}
        />
      )}

      {passwordView && (
        <PasswordResultModal {...passwordView} onClose={closePassword} />
      )}

      {toast && <Toast text={toast} onClose={closeToast} />}
    </main>
  );
}
