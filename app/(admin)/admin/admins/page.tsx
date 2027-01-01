import type { Metadata } from "next";
import AdminsView from "./_components/AdminsView";

export const metadata: Metadata = {
  title: "مدیریت ادمین‌ها | پنل ادمین",
};

export default function AdminsPage() {
  return <AdminsView />;
}
