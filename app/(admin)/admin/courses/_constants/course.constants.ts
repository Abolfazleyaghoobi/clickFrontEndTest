import {
  FiAlertCircle,
  FiFileText,
  FiSearch,
  FiUsers,
  FiVideo,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import type { TabKey } from "../_types/course.types";
import type { Filter } from "../_types/course.types";

export const PATHS = [
  {
    id: "frontend",
    title: "Frontend",
    description: "توسعه رابط کاربری و وب",
  },
  {
    id: "backend",
    title: "Backend",
    description: "توسعه سمت سرور",
  },
  {
    id: "ai",
    title: "AI",
    description: "هوش مصنوعی و ابزارهای آن",
  },
];

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export const TABS: {
  key: TabKey;
  label: string;
  icon: IconType;
  tone: string;
}[] = [
  {
    key: "videos",
    label: "ویدئوها",
    icon: FiVideo,
    tone: "bg-blue/10 text-sky",
  },
  {
    key: "research",
    label: "تحقیق",
    icon: FiSearch,
    tone: "bg-purple-500/10 text-purple-300",
  },
  {
    key: "conference",
    label: "کنفرانس",
    icon: FiUsers,
    tone: "bg-amber-400/10 text-amber-300",
  },
  {
    key: "project",
    label: "پروژه",
    icon: FiFileText,
    tone: "bg-emerald-400/10 text-emerald-300",
  },
  {
    key: "notes",
    label: "توجه و قوانین",
    icon: FiAlertCircle,
    tone: "bg-red-400/10 text-red-300",
  },
];

export const inputClass =
  "h-12 w-full rounded-2xl border border-white/[0.08] bg-black/20 px-4 text-sm text-white outline-none transition placeholder:text-muted/60 focus:border-blue/60 focus:ring-4 focus:ring-blue/10";

export const smallInputClass =
  "h-11 w-full rounded-xl border border-white/[0.07] bg-black/20 px-3 text-xs text-white outline-none transition placeholder:text-muted/60 focus:border-blue/50";

export const COURSE_FILTERS = [
  {
    value: "all",
    label: "همه",
  },
  {
    value: "published",
    label: "منتشر شده",
  },
  {
    value: "draft",
    label: "پیش‌نویس",
  },
] satisfies Array<{
  value: Filter;
  label: string;
}>;
