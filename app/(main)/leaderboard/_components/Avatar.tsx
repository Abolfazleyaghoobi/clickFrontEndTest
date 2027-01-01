"use client";

import Image from "next/image";
import { useState } from "react";
import { Avatar as WinkfoldAvatar } from "@winkfold/avatars";

interface AvatarProps {
  src: string | null;
  name: string;
}

export default function Avatar({ src, name }: AvatarProps) {
  const [hasError, setHasError] = useState(false);

  if (src?.startsWith("winkfold:")) {
    return (
      <WinkfoldAvatar
        avatar={src.slice("winkfold:".length).replace(":", "/")}
        size={48}
        shape="circle"
        title={name}
        className="h-full w-full"
      />
    );
  }

  const imageUrl = src
    ? (() => {
        const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL;

        const normalizedSrc = src.replace("/api/upload/", "/upload/");

        return normalizedSrc.startsWith("http://") ||
          normalizedSrc.startsWith("https://")
          ? normalizedSrc
          : `${serverUrl}${normalizedSrc.startsWith("/") ? "" : "/"}${normalizedSrc}`;
      })()
    : null;

  if (!imageUrl || hasError) {
    return (
      <span
        aria-hidden
        className="flex h-full w-full items-center justify-center bg-blue/15 text-lg font-bold text-blue"
      >
        {name.trim().charAt(0)}
      </span>
    );
  }

  return (
    <Image
      src={imageUrl}
      alt={name}
      width={48}
      height={48}
      sizes="48px"
      unoptimized
      className="h-full w-full object-cover"
      onError={() => {
        console.error("Avatar image failed:", imageUrl);
        setHasError(true);
      }}
    />
  );
}
