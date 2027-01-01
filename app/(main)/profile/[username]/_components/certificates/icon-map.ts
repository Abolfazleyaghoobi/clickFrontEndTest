import type { IconType } from "react-icons";
import {
  FiAward,
  FiBookOpen,
  FiCode,
  FiCoffee,
  FiCpu,
  FiFeather,
  FiGift,
  FiHeart,
  FiShield,
  FiStar,
  FiTarget,
  FiZap,
} from "react-icons/fi";

export interface CertificateStyle {
  /** حرف یا آیکون داخل دایره */
  letter?: string;
  icon?: IconType;
  /** رنگ پایه (برای fallback و shadeColor) */
  color: string;
  /** پس‌زمینه (اگر ندهید، گرادیان از color ساخته می‌شود) */
  bg?: string;
  /** حاشیه (اختیاری) */
  border?: string;
}

const ICON_MAP: Record<string, IconType> = {
  code: FiCode,
  trophy: FiAward,
  star: FiStar,
  zap: FiZap,
  target: FiTarget,
  award: FiAward,
  book: FiBookOpen,
  coffee: FiCoffee,
  cpu: FiCpu,
  feather: FiFeather,
  gift: FiGift,
  heart: FiHeart,
  shield: FiShield,
};

/** رنگ و استایل اختصاصی هر نوع گواهی — دقیقاً طبق نمونه */
const STYLE_MAP: Record<string, CertificateStyle> = {
  frontend_developer: {
    letter: "F",
    color: "#22C55E",
    bg: "linear-gradient(32deg, rgb(1,255,1), rgb(12,66,12))",
  },
  backend_developer: {
    letter: "B",
    color: "#38BDF8",
    // آبی آسمانی → آبی تیره
    bg: "linear-gradient(32deg, rgb(56,189,248), rgb(12,44,66))",
  },
  ui_designer: {
    letter: "U",
    color: "#F59E0B",
    // طلایی → قهوه‌ای
    bg: "linear-gradient(32deg, rgb(245,158,11), rgb(66,44,12))",
  },
  problem_solver: {
    letter: "P",
    color: "#8B5CF6",
    // بنفش → بنفش تیره
    bg: "linear-gradient(32deg, rgb(139,92,246), rgb(44,12,66))",
  },
  ali: {
    letter: "A",
    color: "#EAB308",
    // زرد → قهوه‌ای طلایی
    bg: "linear-gradient(32deg, rgb(234,179,8), rgb(66,50,12))",
  },
};

/**
 * تغییر روشنایی یک رنگ hex.
 * percent مثبت = روشن‌تر، منفی = تیره‌تر.
 */
export function shadeColor(hex: string, percent: number): string {
  let R = 0;
  let G = 0;
  let B = 0;

  if (hex.startsWith("#")) {
    const clean = hex.replace("#", "");
    const full =
      clean.length === 3
        ? clean
            .split("")
            .map((c) => c + c)
            .join("")
        : clean;
    R = parseInt(full.substring(0, 2), 16);
    G = parseInt(full.substring(2, 4), 16);
    B = parseInt(full.substring(4, 6), 16);
  } else if (hex.startsWith("rgb")) {
    const match = hex.match(/\d+/g);
    if (match) {
      R = parseInt(match[0], 10);
      G = parseInt(match[1], 10);
      B = parseInt(match[2], 10);
    }
  }

  R = Math.max(0, Math.min(255, R + Math.round((R * percent) / 100)));
  G = Math.max(0, Math.min(255, G + Math.round((G * percent) / 100)));
  B = Math.max(0, Math.min(255, B + Math.round((B * percent) / 100)));

  return `rgb(${R}, ${G}, ${B})`;
}

export function resolveStyle(
  key: string | undefined | null,
  iconKey: string | undefined | null,
  backendColor: string | undefined | null,
): CertificateStyle {
  // ۱. اگر در STYLE_MAP تعریف شده، از آن استفاده کن
  if (key && STYLE_MAP[key]) return STYLE_MAP[key];

  // ۲. اگر iconKey در ICON_MAP هست
  if (iconKey && ICON_MAP[iconKey.toLowerCase()]) {
    const color = backendColor || "#38BDF8";
    return {
      icon: ICON_MAP[iconKey.toLowerCase()],
      color,
      bg: `linear-gradient(32deg, ${color}, ${shadeColor(color, -60)})`,
    };
  }

  // ۳. fallback: حرف اول key با رنگ backendColor
  const letter = (key || "?").charAt(0).toUpperCase();
  const color = backendColor || "#38BDF8";
  return {
    letter,
    color,
    bg: `linear-gradient(32deg, ${color}, ${shadeColor(color, -60)})`,
  };
}
