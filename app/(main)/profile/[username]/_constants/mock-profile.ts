import {
  HiOutlineTrophy,
  HiOutlineFire,
  HiOutlineRocketLaunch,
  HiOutlineAcademicCap,
  HiOutlineStar,
  HiOutlineCodeBracket,
  HiOutlineServer,
  HiOutlineSquare3Stack3D,
} from "react-icons/hi2";
import type { ProfileData } from "../_types/profile";

/**
 * Placeholder data shaped like the real API response.
 * Swap this for a fetch to `_services` once the backend endpoint exists.
 */
export const MOCK_PROFILE: ProfileData = {
  name: "Mohammad Akbari",
  username: "@mohammad.dev",
  bio: "حسین جون , از دید یه کاربر نگاه کن جون من, منم برم نود جی اس بببینم. اقا ابول ارادت داریم به شما هم :)))  (محل درج بیو)",
  avatarUrl: "/prof.jpg",
  bannerUrl: "/banner.png",
  level: 7,
  xp: 640,
  xpToNextLevel: 1000,
  stepBalance: 4,
  githubUrl: null,
  portfolioUrl: null,
  accountToken: null,

  certificates: [
    {
      id: "frontend",
      key: "frontend",
      title: "Front End",
      icon: HiOutlineCodeBracket,
      color: "#1769ff",
    },
    {
      id: "backend",
      key: "backend",
      title: "Back End",
      icon: HiOutlineServer,
      color: "#38bdf8",
    },
    {
      id: "fullstack",
      key: "fullstack",
      title: "Full Stack",
      icon: HiOutlineSquare3Stack3D,
      color: "#8b5cf6",
    },
  ],

  projects: [
    {
      id: "p1",
      title: "فروشگاه آنلاین لباس",
      description:
        "طراحی و پیاده‌سازی یک فروشگاه اینترنتی با Next.js و Tailwind.",
      imageUrl: "/banner.png",
      tags: ["Next.js", "Tailwind", "TypeScript"],
      href: "#",
    },
    {
      id: "p2",
      title: "داشبورد مدیریت وظایف",
      description: "یک ابزار مدیریت تسک با درگ‌اند‌دراپ و همگام‌سازی لحظه‌ای.",
      imageUrl: "/banner.png",
      tags: ["React", "Zustand"],
      href: "#",
    },
    {
      id: "p3",
      title: "اپلیکیشن وضع‌هوا",
      description: "دریافت اطلاعات آب‌وهوا با API و نمایش گرافیکی داده‌ها.",
      imageUrl: "/banner.png",
      tags: ["JavaScript", "API"],
      href: "#",
    },
  ],

  achievements: [
    {
      id: "a1",
      title: "اولین درس",
      description: "اولین درس رو تموم کردی",
      icon: HiOutlineAcademicCap,
      unlocked: true,
    },
    {
      id: "a2",
      title: "پرشور",
      description: "۷ روز پشت‌سرهم فعالیت",
      icon: HiOutlineFire,
      unlocked: true,
    },
    {
      id: "a3",
      title: "ستاره طلایی",
      description: "نمره کامل توی ۵ آزمون",
      icon: HiOutlineStar,
      unlocked: true,
    },
    {
      id: "a4",
      title: "قهرمان دوره",
      description: "اتمام کامل یک مسیر آموزشی",
      icon: HiOutlineTrophy,
      unlocked: false,
    },
    {
      id: "a5",
      title: "پرتاب سریع",
      description: "تکمیل یک درس در کمتر از یک روز",
      icon: HiOutlineRocketLaunch,
      unlocked: false,
    },
  ],
};
