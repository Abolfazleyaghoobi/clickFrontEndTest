"use client";

import { useCallback, useMemo, useState } from "react";
import { LuPlus, LuRefreshCw } from "react-icons/lu";
import { useRoles } from "../_hooks/useRoles";
import {
  deletePermission,
  deleteRole,
} from "../_services/roles.service";
import type { Permission, Role, RolesTab } from "../_types/roles.types";
import { matchesName, permissionUsage } from "../_utils/roles";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import PermissionFormModal from "./PermissionFormModal";
import PermissionRow from "./PermissionRow";
import RoleCard from "./RoleCard";
import RoleFormModal from "./RoleFormModal";
import RolePermissionsModal from "./RolePermissionsModal";
import RolesStats from "./RolesStats";
import SearchInput from "./SearchInput";
import Select, { type SelectOption } from "./Select";
import Toast from "./Toast";

type RoleModal =
  | { kind: "form"; role: Role | null }
  | { kind: "permissions"; role: Role }
  | { kind: "delete"; role: Role };

type PermissionModal =
  | { kind: "form"; permission: Permission | null }
  | { kind: "delete"; permission: Permission };

export default function RolesView() {
  const { roles, permissions, isLoading, error, reload } = useRoles();

  const [tab, setTab] = useState<RolesTab>("roles");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [roleModal, setRoleModal] = useState<RoleModal | null>(null);
  const [permissionModal, setPermissionModal] = useState<PermissionModal | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const closeToast = useCallback(() => setToast(null), []);
  const closeRoleModal = useCallback(() => setRoleModal(null), []);
  const closePermissionModal = useCallback(() => setPermissionModal(null), []);

  /** بعد از هر عملیات موفق: پیام + دریافت دوبارهٔ داده‌ها */
  const handleDone = useCallback(
    (text: string) => {
      setToast(text);
      reload();
    },
    [reload],
  );

  const usage = useMemo(() => permissionUsage(roles), [roles]);

  const visibleRoles = useMemo(
    () => roles.filter((r) => matchesName(r, search)),
    [roles, search],
  );
  const visiblePermissions = useMemo(
    () => permissions.filter((p) => matchesName(p, search)),
    [permissions, search],
  );

  const isRolesTab = tab === "roles";
  const list = isRolesTab ? visibleRoles : visiblePermissions;
  const total = isRolesTab ? roles.length : permissions.length;

  const sectionOptions: SelectOption<RolesTab>[] = [
    { value: "roles", label: "نقش‌ها", dot: "bg-blue", count: roles.length },
    {
      value: "permissions",
      label: "دسترسی‌ها",
      dot: "bg-violet-500",
      count: permissions.length,
    },
  ];

  function changeTab(next: RolesTab) {
    setTab(next);
    setSearch("");
    setExpandedId(null);
  }

  function openCreate() {
    if (isRolesTab) setRoleModal({ kind: "form", role: null });
    else setPermissionModal({ kind: "form", permission: null });
  }

  return (
    <div className="space-y-5">
      <header className="space-y-3 sm:flex sm:items-center sm:justify-between sm:gap-3 sm:space-y-0">
        <div className="min-w-0">
          <h1 className="text-xl font-black text-foreground sm:text-2xl">
            نقش‌ها و دسترسی‌ها
          </h1>
          <p className="mt-1 text-xs leading-6 text-muted sm:text-sm">
            مدیریت نقش‌های کاربران و دسترسی‌های هر نقش
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center">
          <button
            type="button"
            onClick={reload}
            disabled={isLoading}
            className="inline-flex h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-black/5 active:bg-black/10 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue dark:hover:bg-white/10 sm:h-11 sm:w-auto sm:text-xs"
          >
            <LuRefreshCw className={isLoading ? "animate-spin" : ""} aria-hidden />
            بروزرسانی
          </button>

          <button
            type="button"
            onClick={openCreate}
            disabled={isLoading || !!error}
            className="inline-flex h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-xl bg-blue px-4 text-sm font-bold text-white transition hover:opacity-90 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue/50 sm:h-11 sm:w-auto sm:text-xs"
          >
            <LuPlus aria-hidden />
            {isRolesTab ? "نقش جدید" : "دسترسی جدید"}
          </button>
        </div>
      </header>

      {!isLoading && !error && (
        <RolesStats roles={roles} permissions={permissions} />
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={isRolesTab ? "جستجوی نقش..." : "جستجوی دسترسی..."}
        />
        <Select
          label="انتخاب بخش"
          value={tab}
          options={sectionOptions}
          onChange={changeTab}
          className="sm:w-52 sm:shrink-0"
        />
      </div>

      {isLoading ? (
        <div role="status" aria-label="در حال دریافت اطلاعات" className="space-y-2.5">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[72px] animate-pulse rounded-2xl border border-border bg-black/[0.04] dark:bg-white/[0.04]"
            />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-6 text-center">
          <p className="text-sm leading-7 text-rose-600 dark:text-rose-400">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-bold text-blue transition hover:bg-blue/10"
          >
            تلاش دوباره
          </button>
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-2xl border border-border bg-black/[0.02] px-4 py-12 text-center dark:bg-white/[0.03]">
          <p className="text-sm font-semibold text-foreground">
            {total === 0
              ? isRolesTab
                ? "هنوز نقشی ساخته نشده است."
                : "هنوز دسترسی‌ای ساخته نشده است."
              : "موردی با این جستجو پیدا نشد."}
          </p>
          {total === 0 && (
            <button
              type="button"
              onClick={openCreate}
              className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-blue transition hover:bg-blue/10"
            >
              <LuPlus aria-hidden />
              {isRolesTab ? "ساخت اولین نقش" : "ساخت اولین دسترسی"}
            </button>
          )}
        </div>
      ) : isRolesTab ? (
        <div className="space-y-2.5">
          {visibleRoles.map((role) => (
            <RoleCard
              key={role.id}
              role={role}
              expanded={expandedId === role.id}
              onToggle={() =>
                setExpandedId((cur) => (cur === role.id ? null : role.id))
              }
              onEdit={(r) => setRoleModal({ kind: "form", role: r })}
              onEditPermissions={(r) => setRoleModal({ kind: "permissions", role: r })}
              onDelete={(r) => setRoleModal({ kind: "delete", role: r })}
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-2.5 lg:grid-cols-2">
          {visiblePermissions.map((p) => (
            <PermissionRow
              key={p.id}
              permission={p}
              usedBy={usage[p.id] ?? 0}
              onEdit={(permission) => setPermissionModal({ kind: "form", permission })}
              onDelete={(permission) => setPermissionModal({ kind: "delete", permission })}
            />
          ))}
        </div>
      )}

      {roleModal?.kind === "form" && (
        <RoleFormModal
          role={roleModal.role}
          permissions={permissions}
          onClose={closeRoleModal}
          onDone={handleDone}
        />
      )}

      {roleModal?.kind === "permissions" && (
        <RolePermissionsModal
          role={roleModal.role}
          permissions={permissions}
          onClose={closeRoleModal}
          onDone={handleDone}
        />
      )}

      {roleModal?.kind === "delete" && (
        <ConfirmDeleteModal
          title="حذف نقش"
          description={`نقش «${roleModal.role.name}» برای همیشه حذف می‌شود. این کار قابل بازگشت نیست.`}
          successText="نقش حذف شد."
          onConfirm={() => deleteRole(roleModal.role.id)}
          onClose={closeRoleModal}
          onDone={handleDone}
        />
      )}

      {permissionModal?.kind === "form" && (
        <PermissionFormModal
          permission={permissionModal.permission}
          onClose={closePermissionModal}
          onDone={handleDone}
        />
      )}

      {permissionModal?.kind === "delete" && (
        <ConfirmDeleteModal
          title="حذف دسترسی"
          description={
            (usage[permissionModal.permission.id] ?? 0) > 0
              ? `دسترسی «${permissionModal.permission.name}» در ${usage[permissionModal.permission.id]} نقش استفاده شده است. با حذف آن از همهٔ آن نقش‌ها برداشته می‌شود.`
              : `دسترسی «${permissionModal.permission.name}» برای همیشه حذف می‌شود.`
          }
          successText="دسترسی حذف شد."
          onConfirm={() => deletePermission(permissionModal.permission.id)}
          onClose={closePermissionModal}
          onDone={handleDone}
        />
      )}

      {toast && <Toast text={toast} onClose={closeToast} />}
    </div>
  );
}
