import type { Metadata } from "next";
import RolesView from "./_components/RolesView";

export const metadata: Metadata = {
  title: "نقش‌ها و دسترسی‌ها | پنل ادمین",
};

export default function AdminRolesPage() {
  return <RolesView />;
}
 