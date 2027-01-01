export interface AdminSupportConversation {
  id: string;
  user: { id: string; name: string; username: string; avatarUrl?: string };
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number; // بک‌اند فقط hasUnread دارد: ۰ یا ۱
}

export type SupportChatFilter = "all" | "unread";
export type SupportConversation = AdminSupportConversation;
export type SupportFilter = SupportChatFilter;
