import { io, type Socket } from "socket.io-client";
import {
  API_URL,
  REQUEST_TIMEOUT,
  SOCKET_EVENTS,
  SOCKET_URL,
  SUPPORT_ROUTES,
} from "../_constants/support.constants";
import type {
  ConversationsResponse,
  JoinResult,
  SendResult,
  UnreadResponse,
} from "../_types/support.types";

/* ---------- REST ---------- */

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT),
  });

  if (!response.ok) {
    throw new Error(`Support API error: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

// ادمین
export const getConversations = () =>
  request<ConversationsResponse>(SUPPORT_ROUTES.conversations);

// کاربر
export const getUnreadCount = () =>
  request<UnreadResponse>(SUPPORT_ROUTES.unread);

/* ---------- Socket ---------- */

export type SupportSocketRole = "user" | "support";

const sockets: Record<SupportSocketRole, Socket | null> = {
  user: null,
  support: null,
};

export function getSupportSocket(role: SupportSocketRole): Socket {
  if (!sockets[role]) {
    sockets[role] = io(`${SOCKET_URL}/support`, {
      autoConnect: false,
      withCredentials: true,
      auth: { role },
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
  }

  return sockets[role]!;
}

function emitWithAck<T>(
  role: SupportSocketRole,
  event: string,
  payload: object,
): Promise<T> {
  return new Promise((resolve, reject) => {
    getSupportSocket(role)
      .timeout(REQUEST_TIMEOUT)
      .emit(event, payload, (error: Error | null, result: T) => {
        if (error) reject(error);
        else resolve(result);
      });
  });
}

export const joinConversation = () =>
  emitWithAck<JoinResult>("user", SOCKET_EVENTS.join, {});

// Admin and mentors
export const joinConversationAsAdmin = (roomId: string) =>
  emitWithAck<JoinResult>("support", SOCKET_EVENTS.joinAdmin, { roomId });

export const sendMessage = (
  role: SupportSocketRole,
  roomId: string,
  text: string,
) =>
  emitWithAck<SendResult>(role, SOCKET_EVENTS.send, { roomId, text });
