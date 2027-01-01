"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaGithub, FaTwitter, FaLinkedin } from "react-icons/fa";
import { MdEmail, MdArrowOutward, MdKeyboardArrowDown } from "react-icons/md";

const footerLinks = {
  courses: [
    { href: "/courses/frontend", label: "فرانت‌اند" },
    { href: "/courses/backend", label: "بک‌اند" },
    { href: "/courses/mobile", label: "موبایل" },
    { href: "/courses/design", label: "طراحی" },
  ],

  quickLinks: [
    { href: "/", label: "خانه" },
    { href: "/about", label: "درباره ما" },
    { href: "/team", label: "تیم ما" },
    { href: "/contact", label: "تماس با ما" },
  ],

  support: [
    { href: "/faq", label: "سوالات متداول" },
    { href: "/help", label: "راهنما" },
    { href: "/privacy", label: "حریم خصوصی" },
    { href: "/terms", label: "قوانین" },
  ],
};

const socialLinks = [
  { href: "#", icon: FaGithub, label: "GitHub" },
  { href: "#", icon: FaTwitter, label: "Twitter" },
  { href: "#", icon: FaLinkedin, label: "LinkedIn" },
  { href: "#", icon: MdEmail, label: "Email" },
];

type SectionName = "courses" | "quickLinks" | "support";

export default function Footer() {
  const [openSection, setOpenSection] = useState<SectionName | null>(null);

  const toggleSection = (section: SectionName) => {
    setOpenSection((current) => (current === section ? null : section));
  };

  return (
    <footer
      className="
        relative
        overflow-hidden
        bg-[#08090b]
        px-4
        pb-24
        pt-20
        md:px-8
        md:pb-4
      "
    >
      {/* Footer Card */}
      <div
        className="
          relative
          z-10
          mx-auto
          max-w-7xl
          overflow-hidden
          rounded-[2rem]
          border
          border-white/[0.08]
          bg-[#0d1119]/95
          shadow-[0_25px_80px_rgba(0,0,0,0.45)]
          backdrop-blur-2xl
          md:rounded-[2.5rem]
        "
      >
        {/* Top glow */}
        <div
          className="
            absolute
            left-1/2
            top-0
            h-px
            w-1/2
            -translate-x-1/2
            bg-gradient-to-r
            from-transparent
            via-blue/70
            to-transparent
          "
        />

        {/* Background glow */}
        <div className="absolute -right-32 -top-32 h-72 w-72 rounded-full bg-blue/10 blur-[100px]" />

        <div className="relative px-6 pb-5 pt-12 md:px-10 md:pt-16 lg:px-14">
          {/* Main Footer */}
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-16">
            {/* Brand */}
            <div className="space-y-6 lg:col-span-1">
              <Link href="/" className="group inline-flex items-center gap-3">
                <div
                  className="
                    relative
                    h-12
                    w-12
                    overflow-hidden
                    rounded-2xl
                    ring-1
                    ring-white/15
                    transition-all
                    duration-300
                    group-hover:ring-blue/50
                    group-hover:shadow-[0_0_25px_rgba(37,99,235,0.25)]
                  "
                >
                  <Image
                    src="/logo.jpg"
                    alt="Click University Logo"
                    fill
                    className="object-cover"
                  />
                </div>

                <span className="text-xl font-bold text-white">
                  Click University
                </span>
              </Link>

              <p className="max-w-xs text-sm leading-8 text-white/50">
                پلتفرمی برای یادگیری مهارت‌های دیجیتال و ساختن مسیر حرفه‌ای در
                دنیای تکنولوژی.
              </p>

              <div className="flex items-center gap-2">
                {socialLinks.map((link) => {
                  const Icon = link.icon;

                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      aria-label={link.label}
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-xl
                        border
                        border-white/[0.07]
                        bg-white/[0.03]
                        text-white/50
                        transition-all
                        duration-300
                        hover:-translate-y-1
                        hover:border-blue/30
                        hover:bg-blue/10
                        hover:text-white
                      "
                    >
                      <Icon size={18} />
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Courses */}
            <div>
              <button
                type="button"
                onClick={() => toggleSection("courses")}
                className="
                  flex
                  w-full
                  items-center
                  justify-between
                  gap-2
                  text-right
                  text-base
                  font-semibold
                  text-white
                  md:pointer-events-none
                  md:mb-6
                  md:w-auto
                  md:justify-start
                "
              >
                <span className="flex items-center gap-2">
                  <span className="h-5 w-1.5 rounded-full bg-blue" />
                  دوره ها
                </span>

                <MdKeyboardArrowDown
                  size={22}
                  className={`
                    transition-transform
                    duration-300
                    md:hidden
                    ${openSection === "courses" ? "rotate-180" : ""}
                  `}
                />
              </button>

              <ul
                className={`
                  grid
                  overflow-hidden
                  transition-[grid-template-rows,opacity]
                  duration-300
                  ease-out
                  md:block
                  md:opacity-100
                  ${
                    openSection === "courses"
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }
                `}
              >
                <div className="min-h-0 overflow-hidden">
                  <ul className="mt-4 space-y-4 md:mt-0">
                    {footerLinks.courses.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="
                            group
                            inline-flex
                            items-center
                            gap-1
                            text-sm
                            text-white/80
                            transition-colors
                            hover:text-white
                          "
                        >
                          <span>{link.label}</span>

                          <MdArrowOutward
                            size={14}
                            className="
                              -translate-x-1
                              opacity-0
                              transition-all
                              group-hover:translate-x-0
                              group-hover:opacity-100
                            "
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </ul>
            </div>

            {/* Quick Links */}
            <div>
              <button
                type="button"
                onClick={() => toggleSection("quickLinks")}
                className="
                  flex
                  w-full
                  items-center
                  justify-between
                  gap-2
                  text-right
                  text-base
                  font-semibold
                  text-white
                  md:pointer-events-none
                  md:mb-6
                  md:w-auto
                  md:justify-start
                "
              >
                <span className="flex items-center gap-2">
                  <span className="h-5 w-1.5 rounded-full bg-blue" />
                  لینک‌های سریع
                </span>

                <MdKeyboardArrowDown
                  size={22}
                  className={`
                    transition-transform
                    duration-300
                    md:hidden
                    ${openSection === "quickLinks" ? "rotate-180" : ""}
                  `}
                />
              </button>

              <ul
                className={`
                  grid
                  overflow-hidden
                  transition-[grid-template-rows,opacity]
                  duration-300
                  ease-out
                  md:block
                  md:opacity-100
                  ${
                    openSection === "quickLinks"
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }
                `}
              >
                <div className="min-h-0 overflow-hidden">
                  <ul className="mt-4 space-y-4 md:mt-0">
                    {footerLinks.quickLinks.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="
                            group
                            inline-flex
                            items-center
                            gap-1
                            text-sm
                            text-white/80
                            transition-colors
                            hover:text-white
                          "
                        >
                          <span>{link.label}</span>

                          <MdArrowOutward
                            size={14}
                            className="
                              -translate-x-1
                              opacity-0
                              transition-all
                              group-hover:translate-x-0
                              group-hover:opacity-100
                            "
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </ul>
            </div>

            {/* Support */}
            <div>
              <button
                type="button"
                onClick={() => toggleSection("support")}
                className="
                  flex
                  w-full
                  items-center
                  justify-between
                  gap-2
                  text-right
                  text-base
                  font-semibold
                  text-white
                  md:pointer-events-none
                  md:mb-6
                  md:w-auto
                  md:justify-start
                "
              >
                <span className="flex items-center gap-2">
                  <span className="h-5 w-1.5 rounded-full bg-blue" />
                  پشتیبانی
                </span>

                <MdKeyboardArrowDown
                  size={22}
                  className={`
                    transition-transform
                    duration-300
                    md:hidden
                    ${openSection === "support" ? "rotate-180" : ""}
                  `}
                />
              </button>

              <ul
                className={`
                  grid
                  overflow-hidden
                  transition-[grid-template-rows,opacity]
                  duration-300
                  ease-out
                  md:block
                  md:opacity-100
                  ${
                    openSection === "support"
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }
                `}
              >
                <div className="min-h-0 overflow-hidden">
                  <ul className="mt-4 space-y-4 md:mt-0">
                    {footerLinks.support.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="
                            group
                            inline-flex
                            items-center
                            gap-1
                            text-sm
                            text-white/80
                            transition-colors
                            hover:text-white
                          "
                        >
                          <span>{link.label}</span>

                          <MdArrowOutward
                            size={14}
                            className="
                              -translate-x-1
                              opacity-0
                              transition-all
                              group-hover:translate-x-0
                              group-hover:opacity-100
                            "
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </ul>
            </div>
          </div>

          {/* Bottom */}
          <div
            className="
              mt-12
              flex
              flex-col
              items-center
              justify-between
              gap-4
              border-t
              border-white/[0.07]
              pt-7
              md:flex-row
            "
          >
            <p className="text-xs text-white/35">
              © 2026 Click University. تمامی حقوق محفوظ است.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
