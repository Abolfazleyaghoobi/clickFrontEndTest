"use client";

import EmojiPicker, { Theme, type EmojiClickData } from "emoji-picker-react";

interface SupportEmojiPickerProps {
  onSelect: (emoji: string) => void;
}

export default function SupportEmojiPicker({
  onSelect,
}: SupportEmojiPickerProps) {
  const handleEmojiClick = (emojiData: EmojiClickData) => {
    onSelect(emojiData.emoji);
  };

  return (
    <div className="absolute bottom-14 right-0 z-50 overflow-hidden rounded-2xl border border-border shadow-2xl shadow-black/30">
      <EmojiPicker
        onEmojiClick={handleEmojiClick}
        theme={Theme.DARK}
        lazyLoadEmojis
        searchDisabled={false}
        skinTonesDisabled
        previewConfig={{ showPreview: false }}
        width={320}
        height={400}
      />
    </div>
  );
}
