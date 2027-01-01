"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { FiSend, FiSmile } from "react-icons/fi";
import { MAX_MESSAGE_LENGTH } from "../_constants/support.constants";
import SupportEmojiPicker from "./EmojiPicker";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  compact?: boolean;
}

export default function ChatInput({
  onSend,
  disabled = false,
  compact = false,
}: ChatInputProps) {
  const [value, setValue] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const emojiContainerRef = useRef<HTMLDivElement>(null);

  // ارتفاع اینپوت مثل تلگرام با متن کم و زیاد می‌شود
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [value]);

  const handleSend = useCallback(() => {
    const text = value.trim();
    if (!text || disabled) return; // متن تا وصل شدن پاک نمی‌شود

    onSend(text);
    setValue("");
    requestAnimationFrame(() => textareaRef.current?.focus());
  }, [disabled, onSend, value]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const handleEmojiSelect = useCallback((emoji: string) => {
    setValue((current) =>
      (current + emoji).length > MAX_MESSAGE_LENGTH ? current : current + emoji,
    );
    textareaRef.current?.focus();
  }, []);

  // بستن ایموجی‌پیکر با کلیک بیرون یا Escape
  useEffect(() => {
    if (!showEmojiPicker) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!emojiContainerRef.current?.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowEmojiPicker(false);
        textareaRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showEmojiPicker]);

  return (
    <div
      className={
        compact
          ? "sticky bottom-0 z-30 px-3 pt-2 pb-0"
          : "sticky bottom-0 px-3 py-3"
      }
    >
      <div className="relative mx-auto flex max-w-4xl items-end gap-2">
        <div className="relative flex-1">
          {showEmojiPicker && (
            <div ref={emojiContainerRef}>
              <SupportEmojiPicker onSelect={handleEmojiSelect} />
            </div>
          )}

          <div className="flex items-end gap-1 rounded-[27px] border border-border bg-navy p-1.5 transition-colors duration-200 focus-within:border-blue/60">
            <button
              type="button"
              aria-label="انتخاب ایموجی"
              aria-expanded={showEmojiPicker}
              onClick={() => setShowEmojiPicker((current) => !current)}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-all duration-200 hover:bg-navy-dark hover:text-white active:scale-90"
            >
              <FiSmile size={21} />
            </button>

            <textarea
              ref={textareaRef}
              value={value}
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={(event) => setValue(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="پیامت رو بنویس..."
              rows={1}
              className="max-h-40 min-h-10 min-w-0 flex-1 overflow-y-auto [scrollbar-width:none] resize-none bg-transparent px-2 py-2 text-sm leading-6 text-white outline-none placeholder:text-muted"
            />

            <button
              type="button"
              aria-label="ارسال پیام"
              disabled={disabled || !value.trim()}
              onClick={handleSend}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue text-white shadow-[0_4px_16px_rgba(23,105,255,0.28)] transition-all duration-200 hover:scale-105 hover:bg-sky hover:shadow-[0_6px_20px_rgba(56,189,248,0.35)] active:scale-90 disabled:pointer-events-none disabled:scale-100 disabled:bg-border disabled:text-muted disabled:shadow-none"
            >
              <FiSend
                size={18}
                strokeWidth={2.2}
                className="translate-x-[-1px] translate-y-[1px]"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
