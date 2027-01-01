"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, Users, Phone, Route } from "lucide-react";

interface NavLink {
  href: string;
  label: string;
}

interface MobileNavProps {
  links: NavLink[];
  isVisible: boolean;
}

const iconMap = {
  "/": Home,
  "/courses": BookOpen,
  "/paths": Route,
  "/about": Users,
  "/contact": Phone,
};

export default function MobileNav({ links, isVisible }: MobileNavProps) {
  const pathname = usePathname();

  // لینک خانه را از بقیه جدا می‌کنیم و دقیقاً وسط می‌گذاریم
  const homeLink = links.find((l) => l.href === "/");
  const otherLinks = links.filter((l) => l.href !== "/");
  const middleIndex = Math.floor(otherLinks.length / 2);

  const orderedLinks: NavLink[] = homeLink
    ? [
        ...otherLinks.slice(0, middleIndex),
        homeLink,
        ...otherLinks.slice(middleIndex),
      ]
    : otherLinks;

  return (
    <nav
      className={`
        fixed bottom-3 left-3 right-3
        z-[9998]
        md:hidden
        transition-all duration-500
        ease-[cubic-bezier(0.22,1,0.36,1)]
        will-change-transform
        ${
          isVisible
            ? `
              translate-y-0
              opacity-100
              pointer-events-auto
            `
            : `
              translate-y-6
              opacity-0
              pointer-events-none
            `
        }
      `}
    >
      <div
        className="
          rounded-2xl
          border border-white/[0.08]
          bg-black/70
          backdrop-blur-xl
          shadow-[0_8px_30px_rgba(0,0,0,0.35)]
        "
      >
        <div
          className="
            grid
            items-center
            px-1.5
            py-1.5
          "
          style={{
            gridTemplateColumns: `repeat(${orderedLinks.length}, minmax(0, 1fr))`,
          }}
        >
          {orderedLinks.map((link) => {
            const Icon = iconMap[link.href as keyof typeof iconMap] ?? Home;

            const isHome = link.href === "/";

            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className="
                  relative
                  flex
                  flex-col
                  items-center
                  justify-center
                  py-2
                "
              >
                {/* Active background */}
                <span
                  className={`
                    absolute
                    inset-x-2
                    inset-y-0.5
                    rounded-xl
                    bg-blue/10
                    transition-opacity
                    duration-300
                    ease-out
                    ${isActive ? "opacity-100" : "opacity-0"}
                  `}
                />

                {/* Icon + Label */}
                <span
                  className={`
                    relative
                    flex
                    flex-col
                    items-center
                    gap-1
                    transition-transform
                    duration-300
                    ease-out
                    ${isActive ? "scale-100" : "scale-95"}
                  `}
                >
                  <Icon
                    size={isHome ? 23 : 19}
                    strokeWidth={isActive ? 2.25 : 1.75}
                    className={`
                      transition-colors
                      duration-300
                      ease-out
                      ${isActive ? "text-blue" : "text-white/40"}
                    `}
                  />

                  <span
                    className={`
                      text-[10px]
                      leading-none
                      transition-colors
                      duration-300
                      ease-out
                      ${
                        isActive
                          ? "font-medium text-white"
                          : "font-normal text-white/40"
                      }
                    `}
                  >
                    {link.label}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
