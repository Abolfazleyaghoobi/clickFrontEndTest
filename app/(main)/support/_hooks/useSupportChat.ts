"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_MESSAGE_LENGTH, SOCKET_EVENTS } from "../_constants/support.constants";
import {
  getSupportSocket,
  joinConversation,
  sendMessage,
} from "../_services/support.service";
import type {
  ConnectionStatus,
  MessageDTO,
  SupportMessage,
} from "../_types/support.types";

// جلوگیری از پیام تکراری (ACK و رویداد new-message)
function mergeMessage(list: SupportMessage[], incoming: MessageDTO) {
  if (list.some((item) => item.id === incoming.id)) return list;

  const pending = list.findIndex(
    (item) =>
      item.status === "pending" &&
      item.senderType === incoming.senderType &&
      item.text === incoming.text,
  );

  if (pending === -1) return [...list, incoming];
  return list.map((item, index) => (index === pending ? incoming : item));
}

function sendError(error: unknown) {
  const reason = error instanceof Error ? error.message : "";

  if (reason === "NOT CONNECTED") return "اتصال برقرار نیست";
  if (reason.includes("timed out")) return "سرور پاسخ نداد";
  // پیام‌های فارسی سرور همان‌طور نمایش داده می‌شوند
  return /[\u0600-\u06FF]/.test(reason) ? reason : "ارسال نشد";
}

export function useSupportChat() {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const roomRef = useRef<string | null>(null);

  const join = useCallback(async () => {
    setJoinError(null);

    try {
      const result = await joinConversation();

      if (!result.ok || !result.conversation_id) {
        throw new Error(result.error ?? "JOIN FAILED");
      }

      roomRef.current = result.conversation_id;
      setConversationId(result.conversation_id);

      const history = Array.isArray(result.messages) ? result.messages : [];

      setMessages((current) => [
        ...history,
        ...current.filter((item) => item.status),
      ]);
    } catch (error) {
      console.error(error);
      setJoinError(error instanceof Error ? error.message : "JOIN FAILED");
    }
  }, []);

  useEffect(() => {
    const socket = getSupportSocket("user");

    const handleConnect = () => {
      setStatus("connected");
      void join(); // بعد از هر اتصال مجدد هم باید join شود
    };

    const handleDisconnect = () => {
      roomRef.current = null;
      setConversationId(null);
      setStatus(socket.active ? "connecting" : "disconnected");
    };

    const handleConnectError = (error: Error) => {
      if (error.message === "UNAUTHORIZED") setStatus("unauthorized");
      else setStatus(socket.active ? "connecting" : "disconnected");
    };

    const handleReconnectFailed = () => setStatus("disconnected");

    const handleNewMessage = (message: MessageDTO) => {
      if (message.conversationId !== roomRef.current) return;
      setMessages((current) => mergeMessage(current, message));
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on(SOCKET_EVENTS.newMessage, handleNewMessage);
    socket.io.on("reconnect_failed", handleReconnectFailed);
    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off(SOCKET_EVENTS.newMessage, handleNewMessage);
      socket.io.off("reconnect_failed", handleReconnectFailed);
      socket.disconnect();
    };
  }, [join]);

  const deliver = useCallback(async (tempId: string, text: string) => {
    const roomId = roomRef.current;

    try {
      if (!roomId || !getSupportSocket("user").connected) {
        throw new Error("NOT CONNECTED");
      }

      const result = await sendMessage("user", roomId, text);
      if (!result.ok) throw new Error(result.error);

      const saved = result.message;

      setMessages((current) => {
        if (!saved) {
          return current.map((item) =>
            item.id === tempId ? { ...item, status: undefined } : item,
          );
        }

        return mergeMessage(
          current.filter((item) => item.id !== tempId),
          saved,
        );
      });
    } catch (error) {
      console.error(error);
      setMessages((current) =>
        current.map((item) =>
          item.id === tempId ? { ...item, status: "failed", error: sendError(error) }
            : item,
        ),
      );
    }
  }, []);

  const send = useCallback(
    (value: string) => {
      const text = value.trim();
      if (!text || text.length > MAX_MESSAGE_LENGTH || !roomRef.current) return;

      // randomUUID روی http غیر از localhost در دسترس نیست
      const tempId = `temp-${Date.now()}-${Math.random()}`;

      setMessages((current) => [
        ...current,
        {
          id: tempId,
          conversationId: roomRef.current!,
          senderId: "",
          senderType: "user",
          text,
          createdAt: new Date().toISOString(),
          status: "pending",
        },
      ]);

      void deliver(tempId, text);
    },
    [deliver],
  );

  const retryMessage = useCallback(
    (message: SupportMessage) => {
      setMessages((current) =>
        current.map((item) =>
          item.id === message.id ? { ...item, status: "pending" } : item,
        ),
      );
      void deliver(message.id, message.text);
    },
    [deliver],
  );

  const reconnect = useCallback(() => {
    const socket = getSupportSocket("user");

    if (socket.connected) {
      void join();
    } else {
      setStatus("connecting");
      socket.connect();
    }
  }, [join]);

  return {
    messages,
    status,
    joinError,
    isReady: status === "connected" && conversationId !== null,
    send,
    retryMessage,
    reconnect,
  };
}
