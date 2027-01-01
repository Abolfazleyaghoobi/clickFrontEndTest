"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { adminSupportService } from "../_services/admin-support.service";
import type { MessageDTO, SupportMessage } from "@/app/(main)/support/_types/support.types";

const addMessage = (list: SupportMessage[], message: MessageDTO) =>
  list.some((item) => item.id === message.id) ? list : [...list, message];

export function useAdminChat(roomId: string) {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const activeRef = useRef(true);

  const join = useCallback(async () => {
    setError(null);
    try {
      const result = await adminSupportService.join(roomId);
      if (!result.ok) throw new Error(result.error);
      if (!activeRef.current) return;

      const history = Array.isArray(result.messages) ? result.messages : [];
      setMessages((current) => [...history, ...current.filter((m) => m.status)]);
      setReady(true);
    } catch (err) {
      console.error(err);
      setError("دریافت گفتگو انجام نشد.");
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    activeRef.current = true;
    const socket = adminSupportService.socket();

    const onConnect = () => void join();
    const onDisconnect = () => {
      setReady(false);
      setError("اتصال قطع شد.");
    };
    const onConnectError = (err: Error) => {
      console.error(err.message);
      setLoading(false);
      setError(
        err.message === "UNAUTHORIZED"
          ? "دوباره وارد حساب پشتیبانی شو."
          : "اتصال برقرار نشد.",
      );
    };
    const onMessage = (message: MessageDTO) => {
      if (String(message.conversationId) !== roomId) return;
      setMessages((current) => addMessage(current, message));
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("support:new-message", onMessage);
    if (socket.connected) onConnect();
    else socket.connect();

    return () => {
      activeRef.current = false;
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("support:new-message", onMessage);
      socket.disconnect();
    };
  }, [join, roomId]);

  const deliver = useCallback(
    async (tempId: string, text: string) => {
      const setStatus = (status: "pending" | "failed") =>
        setMessages((current) =>
          current.map((m) => (m.id === tempId ? { ...m, status } : m)),
        );
      setStatus("pending");

      try {
        if (!adminSupportService.socket().connected) throw new Error("OFFLINE");
        const result = await adminSupportService.send(roomId, text);
        if (!result.ok) throw new Error(result.error);

        const saved = result.message;
        setMessages((current) => {
          if (!saved) {
            return current.map((m) =>
              m.id === tempId ? { ...m, status: undefined } : m,
            );
          }
          return addMessage(current.filter((m) => m.id !== tempId), saved);
        });
      } catch (err) {
        console.error(err);
        setStatus("failed");
      }
    },
    [roomId],
  );

  const send = useCallback(
    (text: string) => {
      const id = `temp-${Date.now()}-${Math.random()}`;
      setMessages((current) => [
        ...current,
        {
          id,
          conversationId: roomId,
          senderId: "",
          senderType: "support",
          text,
          createdAt: new Date().toISOString(),
          status: "pending",
        },
      ]);
      void deliver(id, text);
    },
    [deliver, roomId],
  );

  const retry = useCallback(() => {
    const socket = adminSupportService.socket();
    if (socket.connected) void join();
    else socket.connect();
  }, [join]);

  return { messages, ready, loading, error, send, retry, resend: deliver };
}
