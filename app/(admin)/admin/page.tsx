import type { Metadata } from "next";
import DashboardView from "./_dashboard/_components/DashboardView";

export const metadata: Metadata = {
  title: "داشبورد | پنل ادمین",
};

export default function AdminDashboardPage() {
  return <DashboardView />;
}
