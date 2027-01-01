"use client";

import Link from "next/link";
import { ArrowRight, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070b] flex items-center justify-center px-6">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue/10 blur-[130px]" />

        <div className="absolute -left-40 top-20 h-80 w-80 rounded-full bg-sky/10 blur-[110px]" />

        <div className="absolute -right-40 bottom-10 h-80 w-80 rounded-full bg-blue/10 blur-[110px]" />

        <div
          className="
            absolute inset-0 opacity-[0.035]
            bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)]
            bg-[size:60px_60px]
          "
        />
      </div>

      {/* Decorative corners */}
      <div className="absolute left-6 top-6 h-12 w-12 border-l border-t border-white/10" />
      <div className="absolute right-6 top-6 h-12 w-12 border-r border-t border-white/10" />
      <div className="absolute bottom-6 left-6 h-12 w-12 border-b border-l border-white/10" />
      <div className="absolute bottom-6 right-6 h-12 w-12 border-b border-r border-white/10" />

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-2xl text-center">
        {/* 404 */}
        <div className="relative select-none">
          <span
            className="
              block
              text-[clamp(8rem,25vw,15rem)]
              font-bold
              leading-none
              tracking-[-0.08em]
              text-transparent
              bg-clip-text
              bg-gradient-to-b
              from-white
              via-white/70
              to-blue/20
              drop-shadow-[0_0_40px_rgba(37,99,235,0.15)]
            "
          >
            404
          </span>

          {/* Blue glow */}
          <div className="absolute left-1/2 top-1/2 -z-10 h-32 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue/20 blur-[80px]" />
        </div>

        {/* Content */}
        <div
          className="
            mx-auto
            -mt-5
            max-w-xl
            rounded-[2rem]
            border border-white/[0.08]
            bg-white/[0.035]
            p-7
            md:p-9
            backdrop-blur-2xl
            shadow-[0_25px_80px_rgba(0,0,0,0.35)]
          "
        >
          <h1 className="text-2xl font-bold text-white md:text-3xl">
            این صفحه انگار گم شده!
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/45 md:text-base">
            صفحه‌ای که دنبالش هستید وجود ندارد، حذف شده یا شاید آدرس آن اشتباه
            وارد شده باشد.
          </p>

          {/* Actions */}
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="
                group
                inline-flex
                w-full
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-blue
                px-6
                py-3.5
                text-sm
                font-semibold
                text-white
                shadow-[0_10px_30px_rgba(37,99,235,0.25)]
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:bg-blue/90
                hover:shadow-[0_15px_40px_rgba(37,99,235,0.35)]
                sm:w-auto
              "
            >
              <Home size={17} />

              <span>برگشت به خانه</span>

              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />
            </Link>

            <button
              onClick={() => window.history.back()}
              className="
                inline-flex
                w-full
                items-center
                justify-center
                gap-2
                rounded-xl
                border border-white/10
                bg-white/[0.04]
                px-6
                py-3.5
                text-sm
                font-medium
                text-white/70
                backdrop-blur-xl
                transition-all
                duration-300
                hover:border-white/20
                hover:bg-white/[0.08]
                hover:text-white
                sm:w-auto
              "
            >
              صفحه قبلی
            </button>
          </div>
        </div>

        {/* Brand */}
        <p className="mt-7 text-[10px] tracking-[0.3em] text-white/20">
          CLICK UNIVERSITY • LEARN • BUILD • CREATE
        </p>
      </div>
    </main>
  );
}
