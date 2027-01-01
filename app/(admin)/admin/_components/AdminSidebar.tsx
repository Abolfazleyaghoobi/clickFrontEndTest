"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { IconType } from "react-icons";
import {
  FiBell,
  FiBookOpen,
  FiChevronLeft,
  FiChevronRight,
  FiCode,
  FiCreditCard,
  FiGrid,
  FiKey,
  FiLayers,
  FiLogOut,
  FiMenu,
  FiMessageCircle,
  FiMic,
  FiShield,
  FiStar,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";

import {
  fetchCurrentAdmin,
  fetchPendingPaymentsCount,
  logoutAdmin,
  type CurrentAdmin,
} from "../_services/admin-auth.service";

interface AdminSidebarProps {
  open: boolean;
  onToggle: () => void;
  hideMobileHeader?: boolean;
}

interface NavItem {
  label: string;
  href: string;
  icon: IconType;
  /** نشان عددی (فقط موبایل) */
  badge?: "pendingPayments";
}

/** دسکتاپ: همان لیست ساده و قبلی */
const desktopNavigation = [
  {
    title: "منوی اصلی",
    items: [
      { label: "داشبورد", href: "/admin", icon: FiGrid },
      { label: "تراکنش‌ها", href: "/admin/payments", icon: FiCreditCard },
      { label: "مسیرها", href: "/admin/paths", icon: FiLayers },
      { label: "دوره‌ها", href: "/admin/courses", icon: FiBookOpen },
      { label: "مدیریت کاربران", href: "/admin/users", icon: FiUsers },
      { label: "مدیریت ادمین‌ها", href: "/admin/admins", icon: FiShield },
      { label: "نقش‌ها و دسترسی‌ها", href: "/admin/roles", icon: FiKey },
      { label: "پروژه‌های ارسالی", href: "/admin/submissions", icon: FiCode },
      { label: "کنفرانس‌ها", href: "/admin/conferences", icon: FiMic },
      { label: "پشتیبانی", href: "/admin/support", icon: FiMessageCircle },
      { label: "اطلاعیه‌ها", href: "/admin/notifications", icon: FiBell },
    ] satisfies NavItem[],
  },
];

/** موبایل: شبکهٔ گروه‌بندی‌شده */
const mobileNavigation: { id: string; title: string; items: NavItem[] }[] = [
  {
    id: "main",
    title: "اصلی",
    items: [{ label: "داشبورد", href: "/admin", icon: FiGrid }],
  },
  {
    id: "learning",
    title: "آموزش",
    items: [
      { label: "مسیرها", href: "/admin/paths", icon: FiLayers },
      { label: "دوره‌ها", href: "/admin/courses", icon: FiBookOpen },
      { label: "کنفرانس‌ها", href: "/admin/conferences", icon: FiMic },
      { label: "پروژه‌های ارسالی", href: "/admin/submissions", icon: FiCode },
    ],
  },
  {
    id: "people",
    title: "کاربران و دسترسی",
    items: [
      { label: "مدیریت کاربران", href: "/admin/users", icon: FiUsers },
      { label: "مدیریت ادمین‌ها", href: "/admin/admins", icon: FiShield },
      { label: "نقش‌ها و دسترسی‌ها", href: "/admin/roles", icon: FiKey },
    ],
  },
  {
    id: "operations",
    title: "مالی و ارتباط",
    items: [
      {
        label: "تراکنش‌ها",
        href: "/admin/payments",
        icon: FiCreditCard,
        badge: "pendingPayments",
      },
      { label: "پشتیبانی", href: "/admin/support", icon: FiMessageCircle },
      { label: "اطلاعیه‌ها", href: "/admin/notifications", icon: FiBell },
    ],
  },
];

/** مسیری که بعد از خروج به آن می‌رویم */
const LOGIN_PATH = "/admin/login";

const nf = new Intl.NumberFormat("fa-IR");

function formatBadge(count: number): string {
  return count > 99 ? `${nf.format(99)}+` : nf.format(count);
}

function isItemActive(pathname: string, href: string): boolean {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return [...parts[0]].slice(0, 2).join("").toUpperCase();
  return ([...parts[0]][0] + [...parts[1]][0]).toUpperCase();
}

/** برچسب فارسی نقش‌ها؛ نقش ناشناخته با نام خودش نمایش داده می‌شود */
const ROLE_LABELS: Record<string, string> = {
  admin: "ادمین",
  super_admin: "مدیر کل",
  mentor_manager: "مدیر منتورها",
  mentor: "منتور",
};

function roleLabel(role: string): string {
  return ROLE_LABELS[role] ?? role.replace(/_/g, " ");
}

/** مقدارهایی که یعنی ادمین نقشی ندارد (ادمین اصلی) */
const NO_ROLE_VALUES = new Set(["", "none", "null", "undefined", "هیچ"]);

function getRoleInfo(admin: CurrentAdmin | null) {
  const raw = typeof admin?.role === "string" ? admin.role.trim() : "";
  const isFather = NO_ROLE_VALUES.has(raw.toLowerCase());
  return { isFather, label: isFather ? "The Father" : roleLabel(raw) };
}

/** اندازهٔ ناحیهٔ محو در لبه‌های منوی قابل اسکرول (پیکسل) */
const FADE_SIZE = 36;

/**
 * منوی عمودی قابل اسکرول با لبه‌های محوشونده و فلش راهنما.
 * مقدار محو هر لبه با فاصلهٔ باقی‌مانده اسکرول تنظیم می‌شود (۰ تا FADE_SIZE).
 */
function ScrollFadeNav({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [edges, setEdges] = useState({ top: 0, bottom: 0 });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;

    const top = Math.min(el.scrollTop, FADE_SIZE);
    const bottom = Math.min(
      Math.max(el.scrollHeight - el.clientHeight - el.scrollTop, 0),
      FADE_SIZE,
    );

    setEdges((prev) =>
      Math.abs(prev.top - top) < 0.5 && Math.abs(prev.bottom - bottom) < 0.5
        ? prev
        : { top, bottom },
    );
  }, []);

  // اندازه‌گیری اولیه و بعد از تغییر اندازه (ResizeObserver در شروع هم یک بار صدا زده می‌شود)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new ResizeObserver(update);
    observer.observe(el);
    for (const child of Array.from(el.children)) observer.observe(child);

    return () => observer.disconnect();
  }, [update]);

  const mask = `linear-gradient(to bottom, transparent 0, #000 ${edges.top}px, #000 calc(100% - ${edges.bottom}px), transparent 100%)`;
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <nav
        ref={ref}
        onScroll={update}
        aria-label="منوی مدیریت"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
        className="min-h-0 flex-1 scroll-py-10 space-y-4 overflow-y-auto overscroll-contain px-4 pb-3 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </nav>
    </div>
  );
}

function Brand() {
  return (
    <>
      <div className="min-w-0 text-left">
        <h1 className="truncate text-sm font-bold tracking-tight text-white">
          Click University
        </h1>
        <p className="mt-0.5 text-[10px] font-medium tracking-wide text-sky-400/80">
          Admin Panel
        </p>
      </div>

      <div className="relative size-10 shrink-0 overflow-hidden rounded-[10px] ring-1 ring-white/15">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.jpg"
          alt="Click University"
          className="h-full w-full object-cover"
        />
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Profile card (3D)                                                   */
/* ------------------------------------------------------------------ */

interface ProfileCardProps {
  admin: CurrentAdmin | null;
  loaded: boolean;
  collapsed?: boolean;
  loggingOut: boolean;
  error: string | null;
  onLogout: () => void;
}

function RoleChip3D({
  isFather,
  label,
  compact = false,
}: {
  isFather: boolean;
  label: string;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <span
        title={label}
        className={`relative flex size-7 items-center justify-center overflow-hidden rounded-lg border ${
          isFather
            ? "border-amber-200/40 bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 text-[#3b2500] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-3px_4px_rgba(120,53,15,0.45),0_4px_10px_-3px_rgba(245,158,11,0.55)]"
            : "border-sky-200/30 bg-gradient-to-b from-sky-400 via-blue-600 to-blue-800 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_-3px_4px_rgba(8,47,120,0.5),0_4px_10px_-3px_rgba(14,116,244,0.55)]"
        }`}
      >
        <span aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent" />
        {isFather ? (
          <FiStar size={12} className="relative fill-[#3b2500]" />
        ) : (
          <FiShield size={12} className="relative" />
        )}
      </span>
    );
  }

  if (isFather) {
    return (
      <span
        title="ادمین اصلی"
        dir="ltr"
        className="relative flex h-8 items-center justify-center gap-1.5 overflow-hidden rounded-lg border border-amber-200/40 bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 text-[11px] font-black tracking-[0.18em] text-[#3b2500] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-3px_6px_rgba(120,53,15,0.45),0_6px_14px_-5px_rgba(245,158,11,0.6)]"
      >
        <span aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/35 to-transparent" />
        <FiStar
          size={12}
          className="relative shrink-0 fill-[#3b2500] motion-safe:animate-pulse"
        />
        <span className="relative">{label}</span>
      </span>
    );
  }

  return (
    <span className="relative flex h-8 items-center justify-center gap-1.5 overflow-hidden rounded-lg border border-sky-200/30 bg-gradient-to-b from-sky-400 via-blue-600 to-blue-800 text-[11px] font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_-3px_6px_rgba(8,47,120,0.5),0_6px_14px_-5px_rgba(14,116,244,0.6)]">
      <span aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent" />
      <FiShield size={12} className="relative shrink-0" />
      <span className="relative truncate px-1">{label}</span>
    </span>
  );
}

function ProfileCard({
  admin,
  loaded,
  collapsed = false,
  loggingOut,
  error,
  onLogout,
}: ProfileCardProps) {
  const { isFather, label } = getRoleInfo(admin);

  return (
    <div>
      <div
        className={`group/pc relative overflow-hidden rounded-xl border border-white/[0.09] bg-gradient-to-br from-[#0d2250] via-[#0a1d45] to-[#071a3d] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_24px_-14px_rgba(0,0,0,0.7)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-sky-300/30 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_16px_32px_-12px_rgba(23,105,255,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
          collapsed ? "p-1.5" : "p-2"
        }`}
      >
        {/* براق ملایم بالای کارت */}
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.05] to-transparent" />

        {/* لایهٔ شیشه‌ای: با هاور ظاهر می‌شود */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.12] via-white/[0.04] to-transparent opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover/pc:opacity-100 motion-reduce:transition-none"
        />

        {/* نوار نور مورب */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.14] to-transparent opacity-0 transition-all duration-700 ease-out group-hover/pc:left-[140%] group-hover/pc:opacity-100 motion-reduce:hidden"
        />

        <div
          className={`relative flex items-center ${
            collapsed ? "flex-col gap-1.5" : "gap-2"
          }`}
        >
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="relative flex size-9 items-center justify-center overflow-hidden rounded-lg border border-white/20 bg-gradient-to-b from-sky-400 via-blue-600 to-indigo-700 text-xs font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_-4px_7px_rgba(30,27,100,0.5),0_6px_12px_-4px_rgba(14,116,244,0.55)]">
              <span aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent" />
              <span className="relative drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]">
                {admin?.name ? initials(admin.name) : <FiUser size={16} />}
              </span>
            </div>
            <span className="absolute -bottom-0.5 -left-0.5 size-3 rounded-full border-2 border-[#0a1d45] bg-emerald-400 shadow-[0_0_8px_1px_rgba(52,211,153,0.6)]" />
          </div>

          {/* Name + phone */}
          {!collapsed && (
            <div className="min-w-0 flex-1">
              {!loaded ? (
                <div className="space-y-1.5" role="status" aria-label="در حال دریافت اطلاعات">
                  <div className="h-3 w-20 animate-pulse rounded bg-white/15" />
                  <div className="h-2.5 w-16 animate-pulse rounded bg-white/10" />
                </div>
              ) : (
                <>
                  <p className="truncate text-[13px] font-bold text-white">
                    {admin?.name}
                  </p>
                  {admin?.phone && (
                    <p
                      dir="ltr"
                      className="mt-0.5 truncate text-right text-[10.5px] tabular-nums text-sky-200/60"
                    >
                      {admin.phone}
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {/* Logout */}
          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            aria-label="خروج از حساب"
            title={error ?? "خروج از حساب"}
            className="relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-sky-100/70 transition-all duration-200 hover:border-red-300/30 hover:bg-red-500/15 hover:text-red-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 lg:size-8"
          >
            <FiLogOut size={15} className={loggingOut ? "animate-pulse" : ""} />
          </button>
        </div>

        {/* Role */}
        {!collapsed && loaded && admin && (
          <div className="relative mt-2">
            <RoleChip3D isFather={isFather} label={label} />
          </div>
        )}
      </div>

      {error && !collapsed && (
        <p role="alert" className="mt-2 px-1 text-[11px] leading-5 text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sidebar                                                             */
/* ------------------------------------------------------------------ */

export default function AdminSidebar({
  open,
  onToggle,
  hideMobileHeader = false,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [admin, setAdmin] = useState<CurrentAdmin | null>(null);
  const [adminLoaded, setAdminLoaded] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [pending, setPending] = useState(0);

  // اطلاعات ادمینِ واردشده
  useEffect(() => {
    const controller = new AbortController();

    fetchCurrentAdmin(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setAdmin(data);
        setAdminLoaded(true);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setAdminLoaded(true);
      });

    return () => controller.abort();
  }, []);

  // تعداد تراکنش‌های در انتظار (نشان موبایل): با هر تغییر صفحه و هر ۶۰ ثانیه
  useEffect(() => {
    const controller = new AbortController();

    const load = () =>
      fetchPendingPaymentsCount(controller.signal)
        .then((count) => {
          if (!controller.signal.aborted) setPending(count);
        })
        .catch(() => {});

    load();
    const id = setInterval(load, 60_000);

    return () => {
      controller.abort();
      clearInterval(id);
    };
  }, [pathname]);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError(null);

    try {
      await logoutAdmin();
      setMobileOpen(false);
      router.replace(LOGIN_PATH);
      router.refresh();
    } catch (err) {
      setLogoutError(
        err instanceof Error ? err.message : "خروج از حساب انجام نشد.",
      );
      setLoggingOut(false);
    }
  };

  // Close mobile menu with Escape
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Lock body scrolling while mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Close mobile menu when switching to desktop
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleResize = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false);
    };

    mediaQuery.addEventListener("change", handleResize);
    return () => mediaQuery.removeEventListener("change", handleResize);
  }, []);

  const closeMobile = () => setMobileOpen(false);
  const hideWhenCollapsed = open ? "" : "hidden";

  const badgeFor = (item: NavItem) =>
    item.badge === "pendingPayments" ? pending : 0;

  return (
    <>
      {/* ------------------------- Mobile header ------------------------- */}
      <header
        className={`fixed inset-x-0 top-0 z-30 h-16 border-b border-white/[0.07] bg-[#041126]/95 backdrop-blur-2xl lg:hidden ${
          hideMobileHeader ? "hidden" : ""
        }`}
      >
        <Link
          href="/admin"
          dir="ltr"
          onClick={closeMobile}
          className="absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-3"
        >
          <Brand />
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="باز کردن منو"
          aria-expanded={mobileOpen}
          className="absolute left-4 top-1/2 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[10px] border border-white/[0.08] bg-white/[0.04] text-slate-300 transition-all hover:border-sky-400/20 hover:bg-sky-400/10 hover:text-sky-300 active:scale-95"
        >
          <FiMenu size={19} />
          {pending > 0 && (
            <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-[#041126] bg-amber-400" />
          )}
        </button>
      </header>

      {/* ------------------------- Mobile sheet ------------------------- */}
      <button
        type="button"
        tabIndex={mobileOpen ? 0 : -1}
        onClick={closeMobile}
        aria-label="بستن منو"
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="منوی مدیریت"
        inert={!mobileOpen}
        className={`fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col overflow-hidden rounded-t-[28px] border border-b-0 border-white/[0.08] bg-[#071a3d] shadow-[0_-20px_60px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-out motion-reduce:transition-none lg:hidden ${
          mobileOpen ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-sky-400/[0.07] blur-3xl" />

        <div className="relative flex shrink-0 flex-col items-center gap-3 px-4 pt-2.5">
          <span aria-hidden className="h-1 w-10 rounded-full bg-white/20" />

          <div className="flex w-full items-center justify-between">
            <Link
              href="/admin"
              dir="ltr"
              onClick={closeMobile}
              className="flex min-w-0 items-center gap-3"
            >
              <Brand />
            </Link>

            <button
              type="button"
              onClick={closeMobile}
              aria-label="بستن منو"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-white/[0.08] bg-white/[0.04] text-slate-400 transition-all hover:bg-white/[0.08] hover:text-white active:scale-95"
            >
              <FiX size={18} />
            </button>
          </div>
        </div>

        <ScrollFadeNav>
          {mobileNavigation.map((group) => (
            <div key={group.id}>
              <p className="mb-2 px-1 text-[11px] font-semibold tracking-wider text-slate-500">
                {group.title}
              </p>

              <div className="grid grid-cols-3 gap-2">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(pathname, item.href);
                  const badge = badgeFor(item);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobile}
                      aria-current={active ? "page" : undefined}
                      className={`relative flex min-h-[84px] touch-manipulation flex-col items-center justify-center gap-2 rounded-2xl border px-1.5 py-2.5 text-center transition-all active:scale-95 ${
                        active
                          ? "border-sky-400/40 bg-sky-400/[0.12] text-white shadow-[0_0_24px_-8px_rgba(56,189,248,0.6)]"
                          : "border-white/[0.07] bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]"
                      }`}
                    >
                      <span
                        className={`flex size-10 items-center justify-center rounded-xl ${
                          active
                            ? "bg-sky-400/[0.18] text-sky-300"
                            : "bg-white/[0.05] text-slate-400"
                        }`}
                      >
                        <Icon size={20} strokeWidth={active ? 2.1 : 1.8} />
                      </span>

                      <span
                        className={`line-clamp-2 text-[11px] leading-4 ${
                          active ? "font-bold" : "font-medium"
                        }`}
                      >
                        {item.label}
                      </span>

                      {badge > 0 && (
                        <span className="absolute left-1.5 top-1.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-3 text-[#1a1203]">
                          {formatBadge(badge)}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </ScrollFadeNav>

        <div
          className="relative shrink-0 border-t border-white/[0.07] px-4 pt-3"
          style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
        >
          <ProfileCard
            admin={admin}
            loaded={adminLoaded}
            loggingOut={loggingOut}
            error={logoutError}
            onLogout={handleLogout}
          />
        </div>
      </div>

      {/* ------------------------- Desktop sidebar (قبلی) ------------------------- */}
      <aside
        className={`fixed bottom-5 right-5 top-5 z-50 hidden flex-col overflow-hidden rounded-[16px] border border-white/[0.08] bg-[#071a3d] shadow-none transition-[width] duration-300 ease-out lg:flex ${
          open ? "w-[280px]" : "w-[86px]"
        }`}
      >
        {/* Ambient Glow */}
        <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-sky-400/[0.07] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 size-56 rounded-full bg-blue-500/[0.06] blur-3xl" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        {/* Sidebar Header */}
        <div
          className={`relative flex h-[76px] shrink-0 items-center justify-between px-5 ${
            open ? "" : "justify-center px-0"
          }`}
        >
          <Link
            href="/admin"
            dir="ltr"
            className={`flex min-w-0 items-center gap-3 ${hideWhenCollapsed}`}
          >
            <Brand />
          </Link>

          <button
            type="button"
            onClick={onToggle}
            aria-label={open ? "جمع کردن سایدبار" : "باز کردن سایدبار"}
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-white/[0.08] bg-white/[0.03] text-slate-400 transition-all hover:bg-white/[0.08] hover:text-white active:scale-95"
          >
            {open ? (
              <FiChevronRight size={18} strokeWidth={1.8} />
            ) : (
              <FiChevronLeft size={18} strokeWidth={1.8} />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav
          aria-label="منوی مدیریت"
          className="relative flex-1 space-y-4 overflow-y-auto px-3 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {desktopNavigation.map((group) => (
            <div key={group.title}>
              <p
                className={`mb-2.5 px-3 text-[10px] font-semibold tracking-wider text-slate-500 ${hideWhenCollapsed}`}
              >
                {group.title}
              </p>

              {/* Divider shown only when collapsed */}
              <div
                className={`mx-3 mb-2.5 hidden h-px bg-white/[0.07] ${
                  open ? "" : "!block"
                }`}
              />

              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = isItemActive(pathname, item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={!open ? item.label : undefined}
                      aria-current={isActive ? "page" : undefined}
                      className={`
                        group relative flex h-11 cursor-pointer items-center gap-3
                        rounded-[10px] px-2.5
                        transition-all duration-200
                        ${open ? "" : "justify-center gap-0 px-0"}
                        ${
                          isActive
                            ? "bg-gradient-to-l from-sky-400/[0.16] via-sky-400/[0.06] to-transparent text-white ring-1 ring-inset ring-sky-300/[0.14]"
                            : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"
                        }
                      `}
                    >
                      {isActive && (
                        <span className="absolute -right-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-l-full bg-sky-400 shadow-[0_0_14px_2px_rgba(56,189,248,0.7)]" />
                      )}

                      <span
                        className={`
                          flex size-9 shrink-0 items-center justify-center
                          rounded-[8px] transition-all duration-200
                          ${
                            isActive
                              ? "bg-sky-400/[0.16] text-sky-300 shadow-[0_0_18px_-2px_rgba(56,189,248,0.55)]"
                              : "bg-transparent text-slate-500 group-hover:bg-white/[0.06] group-hover:text-slate-200"
                          }
                        `}
                      >
                        <Icon size={18} strokeWidth={isActive ? 2.1 : 1.8} />
                      </span>

                      <span
                        className={`truncate text-sm ${
                          isActive ? "font-semibold" : "font-medium"
                        } ${hideWhenCollapsed}`}
                      >
                        {item.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Admin Profile */}
        <div className="relative shrink-0 p-3">
          <ProfileCard
            admin={admin}
            loaded={adminLoaded}
            collapsed={!open}
            loggingOut={loggingOut}
            error={logoutError}
            onLogout={handleLogout}
          />
        </div>
      </aside>
    </>
  );
}
