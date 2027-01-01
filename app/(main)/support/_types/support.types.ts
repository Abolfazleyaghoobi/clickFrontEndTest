export type MessageSender = "user" | "support";

export interface MessageDTO {
  id: string;
  conversationId: string;
  senderId: string;
  senderType: MessageSender;
  text: string;
  createdAt: string;
}

// status فقط سمت فرانت است
export interface SupportMessage extends MessageDTO {
  status?: "pending" | "failed";
  error?: string; // دلیل ارسال نشدن
}

export interface JoinResult {
  ok: boolean;
  error?: string;
  conversation_id?: string;
  messages?: MessageDTO[] | string; // بک‌اند گاهی "no messages" برمی‌گرداند
}

export type SendResult =
  | { ok: true; message?: MessageDTO }
  | { ok: false; error: string };

export type ConnectionStatus =
  | "connecting"
  | "connected"
  | "disconnected"
  | "unauthorized";

export interface ConversationsResponse<T = unknown> {
  totalConversations: number;
  unreadConversations: number;
  conversations: T[];
}

export interface UnreadResponse {
  unreadCount: number;
}
