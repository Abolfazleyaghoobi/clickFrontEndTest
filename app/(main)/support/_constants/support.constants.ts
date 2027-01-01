export const SUPPORT_INFO = {
  name: "پشتیبانی",
  status: "۲۴/۷ در خدمت شما",
};

export const WELCOME_TEXT = "سلام 👋\nبه پشتیبانی کلیک خوش اومدی.";
export const MAX_MESSAGE_LENGTH = 4000;
export const REQUEST_TIMEOUT = 10_000;

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? API_URL;

export const SUPPORT_ROUTES = {
  conversations: "/support/get-conversation",
  // TODO: مسیر پیشنهادی؛ بعد از اصلاح بک‌اند تأیید شود
  unread: "/support/get-unread",
};

export const SOCKET_EVENTS = {
  join: "support:join",
  joinAdmin: "support:joinAdmin",
  send: "support:send",
  newMessage: "support:new-message",
} as const;
