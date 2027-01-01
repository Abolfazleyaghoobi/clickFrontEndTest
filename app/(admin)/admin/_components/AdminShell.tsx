"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
import AccessBoundary from "./AccessBoundary";

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();
  const isSupportList = pathname === "/admin/support";
  const isSupportChat = pathname.startsWith("/admin/support/");
  const isSupport = isSupportList || isSupportChat;

  // لیست: در موبایل اسکرول دارد. گفتگو: فقط پیام‌ها اسکرول دارند
  const mainClass = isSupport
    ? `min-w-0 p-0 lg:px-10 lg:py-8 ${
        isSupportList
          ? "overflow-y-auto overscroll-contain pt-[84px] sm:pt-[92px] lg:overflow-hidden lg:pt-8"
          : "overflow-hidden"
      }`
    : "overflow-y-auto overscroll-contain px-5 pb-5 pt-[84px] [scrollbar-color:rgba(255,255,255,0.18)_transparent] [scrollbar-width:thin] sm:px-7 sm:pb-7 sm:pt-[92px] lg:px-10 lg:py-8";

  return (
    // خود صفحه اسکرول نمی‌شود؛ فقط <main>
    <div className="h-[100dvh] overflow-hidden bg-background">
      <AdminSidebar
        open={sidebarOpen}
        onToggle={() => setSidebarOpen((current) => !current)}
        hideMobileHeader={isSupportChat}
      />

      <main
        className={`h-[100dvh] transition-[margin] duration-300 ease-out ${mainClass} ${
          sidebarOpen ? "lg:mr-[310px]" : "lg:mr-[116px]"
        }`}
      >
        <AccessBoundary>{children}</AccessBoundary>
      </main>
    </div>
  );
}
