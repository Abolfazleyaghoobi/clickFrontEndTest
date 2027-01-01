"use client";

import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiLogIn, FiUser } from "react-icons/fi";
import MobileNav from "./MobileNav";

const navLinks = [
  { href: "/", label: "خانه" },
  { href: "/paths", label: "مسیر‌ها" },
  { href: "/courses", label: "دوره‌ها" },
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس" },
];

// Minimum scroll amount before showing the header
const SCROLL_THRESHOLD = 8;

const iconBtnClass = `
  flex items-center justify-center
  rounded-xl
  border border-white/[0.08]
  bg-white/[0.05]
  p-2.5
  text-white/80
  transition-all duration-300
  hover:bg-white/10
  hover:text-white
`;

// کلاس‌های ثابت خارج از کامپوننت تا هر رندر دوباره ساخته نشن
const HEADER_BASE =
  "fixed left-1/2 top-4 z-[9999] w-[calc(100%-2rem)] max-w-6xl -translate-x-1/2 rounded-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform";

const HEADER_VISIBLE = [
  "translate-y-0",
  "opacity-100",
  "border",
  "border-white/10",
  "bg-black/75",
  "shadow-[0_12px_40px_rgba(0,0,0,0.45)]",
  "backdrop-blur-2xl",
  "pointer-events-auto",
];

const HEADER_HIDDEN = [
  "-translate-y-6",
  "opacity-0",
  "border-transparent",
  "bg-transparent",
  "pointer-events-none",
];

export default function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const scrolledRef = useRef(false);
  const tickingRef = useRef(false);

  // این state فقط برای MobileNav لازمه، نه برای خود هدر
  const [isScrolledForMobile, setIsScrolledForMobile] = useState(false);

  const pathname = usePathname();

  // TODO: Replace with your real authentication state
  const [isLoggedIn] = useState(false);
  const userName = "محمد";

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    // حالت اولیه: هدر مخفیه
    el.classList.add(...HEADER_HIDDEN);

    const applyScrolledState = (scrolled: boolean) => {
      if (scrolledRef.current === scrolled) return;
      scrolledRef.current = scrolled;

      // دستکاری مستقیم DOM — بدون re-render خود Header
      if (scrolled) {
        el.classList.remove(...HEADER_HIDDEN);
        el.classList.add(...HEADER_VISIBLE);
      } else {
        el.classList.remove(...HEADER_VISIBLE);
        el.classList.add(...HEADER_HIDDEN);
      }

      // فقط MobileNav (کامپوننت جدا) نیاز به state داره
      setIsScrolledForMobile(scrolled);
    };

    const updateScrollState = () => {
      applyScrolledState(window.scrollY > SCROLL_THRESHOLD);
      tickingRef.current = false;
    };

    const handleScroll = () => {
      if (!tickingRef.current) {
        tickingRef.current = true;
        requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Desktop / Tablet Header */}
      <header ref={headerRef} className={HEADER_BASE}>
        <div
          className="
            relative flex items-center justify-between
            px-4
            py-2.5
            md:grid
            md:grid-cols-[auto_1fr_auto]
            md:gap-3
            md:px-5
            lg:px-7
          "
        >
          {/* Login / Mobile Profile */}
          <div className="flex items-center gap-2 md:order-1">
            {!isLoggedIn ? (
              <Link
                href="/login"
                className={`${iconBtnClass} md:hidden`}
                aria-label="ورود"
              >
                <FiLogIn size={20} />
              </Link>
            ) : (
              <Link
                href="/profile"
                className={`${iconBtnClass} gap-2 px-3 md:hidden`}
              >
                <FiUser size={20} />

                <span className="text-sm font-medium text-white">
                  {userName}
                </span>
              </Link>
            )}

            {/* Desktop Login */}
            {!isLoggedIn && (
              <Link
                href="/login"
                className={`hidden md:flex ${iconBtnClass}`}
                aria-label="ورود"
              >
                <FiLogIn size={20} />
              </Link>
            )}
          </div>

          {/* Desktop Navigation — memo شده، فقط با تغییر pathname دوباره رندر می‌شه */}
          <DesktopNav pathname={pathname} />

          {/* Logo / Desktop Profile */}
          <div className="flex items-center gap-3 md:order-3 md:justify-self-end">
            {/* Desktop Profile */}
            {isLoggedIn && (
              <Link
                href="/profile"
                className={`${iconBtnClass} hidden gap-2 px-3 md:flex`}
              >
                <FiUser size={20} />

                <span className="text-sm font-medium text-white">
                  {userName}
                </span>
              </Link>
            )}

            {/* Logo */}
            <Logo />
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <MobileNav links={navLinks} isVisible={isScrolledForMobile} />
    </>
  );
}

/**
 * ناوبری دسکتاپ به‌صورت جدا memo شده.
 * چون فقط به pathname وابسته‌ست، با toggle شدن اسکرول (که دیگه اصلاً
 * باعث re-render خود Header نمی‌شه) دوباره محاسبه نمی‌شه.
 */
const DesktopNav = memo(function DesktopNav({
  pathname,
}: {
  pathname: string;
}) {
  return (
    <nav className="hidden items-center justify-center gap-1 md:order-2 md:flex lg:gap-2">
      {navLinks.map((link) => {
        const isActive =
          link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`
              group relative whitespace-nowrap rounded-xl
              px-3 py-2 lg:px-4
              text-sm font-medium
              transition-all duration-300
              ${
                isActive
                  ? "bg-white/[0.06] text-white"
                  : "text-white/70 hover:bg-white/[0.06] hover:text-white"
              }
            `}
          >
            {link.label}

            <span
              className={`
                absolute bottom-1.5 left-1/2
                h-px
                -translate-x-1/2
                bg-blue
                shadow-[0_0_8px_rgba(23,105,255,0.8)]
                transition-all duration-300
                ${isActive ? "w-5" : "w-0 group-hover:w-5"}
              `}
            />
          </Link>
        );
      })}
    </nav>
  );
});

/**
 * لوگو به‌صورت جدا memo شده — بدون props متغیر، پس هیچ‌وقت دوباره رندر نمی‌شه.
 */
const Logo = memo(function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-3">
      <span className="whitespace-nowrap text-base font-bold tracking-tight text-white md:text-lg">
        Click University
      </span>

      <div
        className="
          relative h-9 w-9
          shrink-0
          overflow-hidden
          rounded-xl
          ring-1 ring-white/15
          transition-all duration-500
          group-hover:ring-blue/50
          group-hover:shadow-[0_0_20px_rgba(37,99,235,0.2)]
        "
      >
        <Image
          src="/logo.jpg"
          alt="Click University Logo"
          fill
          className="object-cover"
          priority
        />
      </div>
    </Link>
  );
});
