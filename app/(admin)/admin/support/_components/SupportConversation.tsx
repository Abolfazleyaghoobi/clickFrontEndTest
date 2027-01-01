"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { adminSupportService } from "../_services/admin-support.service";
import type { AdminSupportConversation } from "../_types/admin-support.types";
import SupportChatView from "./SupportChatView";

export default function SupportConversation() {
  const router = useRouter();
  // نام پوشه [username] است ولی مقدارش شناسه گفتگوست
  const { username } = useParams<{ username: string }>();
  const roomId = decodeURIComponent(username);
  const [user, setUser] = useState<AdminSupportConversation["user"]>();

  useEffect(() => {
    adminSupportService
      .getInbox()
      .then(({ items }) =>
        setUser(items.find((item) => item.id === roomId)?.user),
      )
      .catch(console.error);
  }, [roomId]);

  return (
    <main className="flex h-full w-full min-w-0 flex-col overflow-hidden bg-[#091426] pb-[max(8px,env(safe-area-inset-bottom))] lg:h-[calc(100dvh-48px)] lg:pb-3 lg:rounded-[28px]">
      <SupportChatView
        key={roomId}
        roomId={roomId}
        user={user}
        onBack={() => router.push("/admin/support")}
      />
    </main>
  );
}
