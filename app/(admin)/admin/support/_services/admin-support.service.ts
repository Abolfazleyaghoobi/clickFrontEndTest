// تمام ارتباط ادمین با بک‌اند از این فایل
import {
  getConversations,
  getSupportSocket,
  joinConversationAsAdmin,
  sendMessage,
} from "@/app/(main)/support/_services/support.service";
import type { AdminSupportConversation } from "../_types/admin-support.types";

// TODO: بعد از دیدن JSON واقعی، نام فیلدها را دقیق کن
function toConversation(raw: any): AdminSupportConversation {
  const user = raw.user ?? {};
  const profile = raw.profile ?? user.profile ?? {};
  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ");

  return {
    id: String(raw.id),
    user: {
      id: String(user.id ?? ""),
      name: String(
        fullName || profile.fullName || profile.name || user.name ||
          user.username || `گفتگوی ${raw.id}`,
      ),
      username: String(user.username ?? profile.username ?? ""),
      avatarUrl: profile.avatarUrl ?? profile.avatar ?? user.avatarUrl,
    },
    lastMessage:
      raw.lastMessage?.text ?? raw.lastMessage ?? "برای دیدن پیام‌ها باز کن",
    lastMessageAt: raw.lastMessageAt ?? "",
    unreadCount: raw.hasUnread && raw.hasUnread !== "0" ? 1 : 0,
  };
}

async function getInbox() {
  const data = await getConversations();

  if (!Array.isArray(data.conversations)) {
    // احتمالاً Route تکراری /get-conversation در بک‌اند
    throw new Error("INVALID ADMIN RESPONSE");
  }

  return {
    items: data.conversations.map(toConversation),
    counts: {
      all: data.totalConversations,
      unread: data.unreadConversations,
    },
  };
}

export const adminSupportService = {
  getInbox,
  join: joinConversationAsAdmin,
  send: (roomId: string, text: string) =>
    sendMessage("support", roomId, text),
  socket: () => getSupportSocket("support"),
};
