"use client";

import { useEffect, useRef } from "react";
import ChatInput from "./_components/ChatInput";
import ChatMessages from "./_components/ChatMessages";
import ChatStatus, { type ChatProblem } from "./_components/ChatStatus";
import SupportHeader from "./_components/SupportHeader";
import { useSupportChat } from "./_hooks/useSupportChat";

export default function SupportPage() {
  const {
    messages,
    status,
    joinError,
    isReady,
    send,
    retryMessage,
    reconnect,
  } = useSupportChat();

  const scrollRef = useRef<HTMLElement>(null);
  const stickToBottom = useRef(true);

  // Preserve the current scroll position when reading older messages.
  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    if (stickToBottom.current || messages.at(-1)?.status === "pending") {
      element.scrollTop = element.scrollHeight;
    }
  }, [messages]);

  // Keep the latest message visible when the input height changes.
  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    const observer = new ResizeObserver(() => {
      if (stickToBottom.current) {
        element.scrollTop = element.scrollHeight;
      }
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const handleScroll = () => {
    const element = scrollRef.current;
    if (!element) return;

    stickToBottom.current =
      element.scrollHeight - element.scrollTop - element.clientHeight < 80;
  };

  const joinFailed = joinError?.includes("JOIN FAILED") === true;

  let problem: ChatProblem | null = null;

  if (status === "unauthorized" || joinFailed) {
    problem = {
      title: "نیاز به ورود دوباره",
      detail: "برای ادامه گفتگو، وارد حساب کاربری خود شوید.",
    };
  } else if (status === "disconnected") {
    problem = {
      title: "اتصال برقرار نشد",
      detail: "اینترنتت رو بررسی کن و دوباره امتحان کن.",
    };
  } else if (status === "connected" && joinError) {
    problem = {
      title: "گفتگو بارگذاری نشد",
      detail: joinError.includes("timed out")
        ? "سرور پاسخ نداد. کمی بعد دوباره امتحان کن."
        : "دریافت پیام‌ها با مشکل مواجه شد.",
      code: joinError,
    };
  } else if (!isReady) {
    problem = {
      title: "در حال اتصال...",
      loading: true,
    };
  }

  const fullScreen = problem !== null && messages.length === 0;
  const unauthorized = status === "unauthorized" || joinFailed;

  return (
    <main className="flex h-[100dvh] w-full min-w-0 max-w-full flex-col overflow-hidden bg-background">
      <SupportHeader status={status} hasError={joinError !== null} />

      <section
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain"
      >
        {problem && fullScreen ? (
          <ChatStatus
            {...problem}
            unauthorized={unauthorized}
            onRetry={reconnect}
          />
        ) : (
          <ChatMessages messages={messages} onRetry={retryMessage} />
        )}
      </section>

      {problem && !fullScreen && (
        <ChatStatus
          {...problem}
          compact
          unauthorized={unauthorized}
          onRetry={reconnect}
        />
      )}

      <ChatInput onSend={send} disabled={!isReady} />
    </main>
  );
}
