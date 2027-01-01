import { NextResponse, type NextRequest } from "next/server";

/**
 * نام کوکی‌هایی که بک‌اند بعد از لاگین می‌گذارد (در .env.local).
 * کوکی کاربر لازم نیست دقیق باشد: اگر پیدا نشد، همهٔ کوکی‌ها بررسی می‌شوند
 * و JWT با type = "user" توکن کاربر حساب می‌شود.
 */
const USER_COOKIE = process.env.AUTH_USER_COOKIE ?? "token";
const ADMIN_COOKIE = process.env.AUTH_ADMIN_COOKIE ?? "admin_token";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3100/api"
).replace(/\/+$/, "");

const ADMIN_LOGIN = "/admin/login";
const ADMIN_HOME = "/admin";
const USER_LOGIN = "/login";

interface TokenInfo {
  valid: boolean;
  id?: string;
  type?: string;
}

/**
 * توکن را فقط می‌خواند (بدون بررسی امضا) و انقضای آن را چک می‌کند.
 * strict = true: فقط JWT قابل خواندن پذیرفته می‌شود.
 */
function readToken(value: string | undefined, strict = false): TokenInfo {
  if (!value) return { valid: false };

  const parts = value.split(".");
  if (parts.length !== 3) return { valid: !strict };

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as {
      id?: string | number;
      type?: string;
      exp?: number;
    };

    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return { valid: false };
    }

    return {
      valid: true,
      id: payload.id !== undefined ? String(payload.id) : undefined,
      type: payload.type,
    };
  } catch {
    return { valid: !strict };
  }
}

/** توکن کاربر: اول کوکی تنظیم‌شده، بعد جست‌وجو بین همهٔ کوکی‌ها */
function findUserToken(request: NextRequest): TokenInfo {
  const preferred = readToken(request.cookies.get(USER_COOKIE)?.value);

  if (
    preferred.valid &&
    preferred.id &&
    (!preferred.type || preferred.type === "user")
  ) {
    return preferred;
  }

  for (const cookie of request.cookies.getAll()) {
    const info = readToken(cookie.value, true);
    if (info.valid && info.id && info.type === "user") return info;
  }

  return { valid: false };
}

/** نام کاربری را با کوکی‌های خود کاربر از بک‌اند می‌گیرد: GET /profile */
async function fetchUsername(request: NextRequest): Promise<string | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/profile`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        cookie: request.headers.get("cookie") ?? "",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });

    if (!response.ok) return null;

    const result = (await response.json().catch(() => null)) as {
      data?: { username?: string };
    } | null;

    const username = result?.data?.username;
    return typeof username === "string" && username ? username : null;
  } catch {
    return null;
  }
}

function redirectTo(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  return NextResponse.redirect(url);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sameCookie = USER_COOKIE === ADMIN_COOKIE;

  const admin = readToken(request.cookies.get(ADMIN_COOKIE)?.value);
  const isAdmin = admin.valid && (!sameCookie || admin.type !== "user");

  /* ----------------------------- بخش ادمین ----------------------------- */
  if (pathname === ADMIN_LOGIN || pathname === `${ADMIN_LOGIN}/`) {
    // ادمینِ واردشده نباید صفحهٔ ورود را ببیند
    if (isAdmin) return redirectTo(request, ADMIN_HOME);
    return NextResponse.next();
  }

  if (pathname === ADMIN_HOME || pathname.startsWith(`${ADMIN_HOME}/`)) {
    if (!isAdmin) {
      if (process.env.NODE_ENV !== "production") {
        const names = request.cookies.getAll().map((c) => c.name);
        console.log(
          `[proxy] ${pathname}: کوکی ادمین ("${ADMIN_COOKIE}") معتبر نبود. کوکی‌های موجود:`,
          names.length ? names : "هیچ",
        );
      }
      return redirectTo(request, ADMIN_LOGIN);
    }
    return NextResponse.next();
  }

  /* ----------------------------- بخش کاربر ----------------------------- */
  if (pathname === USER_LOGIN || pathname === `${USER_LOGIN}/`) {
    const user = findUserToken(request);

    if (!user.valid || !user.id) return NextResponse.next();

    // آدرس پروفایل با نام کاربری است، نه شناسه
    const username = await fetchUsername(request);

    if (process.env.NODE_ENV !== "production") {
      console.log(
        `[proxy] /login: کاربر id=${user.id}، نام کاربری: ${username ?? "دریافت نشد"}`,
      );
    }

    if (username) {
      return redirectTo(request, `/profile/${encodeURIComponent(username)}`);
    }

    // اگر نام کاربری گرفته نشد، به‌جای ریدایرکت خراب صفحهٔ ورود را نشان بده
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};
