import Image from "next/image";
import { HiOutlineFire } from "react-icons/hi2";

export default function LeaderboardHeader() {
  return (
    <div className="relative mb-10 flex flex-col items-center gap-3 text-center sm:mb-14">
      <div className="pointer-events-none absolute -top-10 left-1/2 h-52 w-52 -translate-x-1/2 rounded-full bg-blue/20 blur-[100px]" />

      <div className="relative h-14 w-14 overflow-hidden rounded-2xl ring-1 ring-white/15 shadow-[0_10px_30px_rgba(23,105,255,0.15)]">
        <Image
          src="/logo.jpg"
          alt="Click University"
          fill
          className="object-cover"
          priority
        />
      </div>

      <h1 className="relative bg-gradient-to-b from-white to-white/60 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent sm:text-4xl">
        برترین دانشجوهای دانشگاهِ کلیک
      </h1>

      <p className="relative text-xs text-muted sm:text-sm">
        رتبه‌بندی بر اساس امتیاز و لول کاربران
      </p>
    </div>
  );
}
