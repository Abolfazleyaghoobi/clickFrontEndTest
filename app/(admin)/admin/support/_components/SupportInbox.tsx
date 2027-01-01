"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ConversationList from "./ConversationList";
import { adminSupportService } from "../_services/admin-support.service";
import type {
  AdminSupportConversation,
  SupportChatFilter,
} from "../_types/admin-support.types";

export default function SupportInbox() {
  const router = useRouter();
  const [data, setData] = useState<{
    items: AdminSupportConversation[];
    counts: { all: number; unread: number };
  } | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<SupportChatFilter>("all");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    try {
      setData(await adminSupportService.getInbox());
      setFailed(false);
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
  }, []);

  // بک‌اند رویدادی برای تغییر لیست ندارد، پس هر ۱۰ ثانیه تازه می‌شود
  useEffect(() => {
    void load();
    const timer = setInterval(load, 10_000);
    return () => clearInterval(timer);
  }, [load]);

  const search = query.trim().toLowerCase();
  const visible = (data?.items ?? []).filter(
    (item) =>
      (filter === "all" || item.unreadCount > 0) &&
      `${item.user.name} ${item.user.username} ${item.lastMessage}`
        .toLowerCase()
        .includes(search),
  );

  return (
    <main className="flex h-auto min-h-[100dvh] w-full min-w-0 max-w-full flex-col overflow-visible bg-[#091426] lg:h-[calc(100dvh-32px)] lg:min-h-0 lg:-mb-6 lg:overflow-hidden lg:rounded-[28px]">
      <ConversationList
        conversations={visible}
        filter={filter}
        onFilterChange={setFilter}
        onSelect={(id) => router.push(`/admin/support/${encodeURIComponent(id)}`)}
        query={query}
        onQueryChange={setQuery}
        counts={data?.counts ?? { all: 0, unread: 0 }}
        loading={!data && !failed}
        error={!data && failed ? "دریافت گفتگوها با مشکل مواجه شد." : null}
        onRetry={() => {
          setFailed(false);
          void load();
        }}
      />
    </main>
  );
}
