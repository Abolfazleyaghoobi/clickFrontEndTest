import type { Metadata } from "next";
import PaymentsView from "./_components/PaymentsView";

export const metadata: Metadata = {
  title: "پرداخت‌ها | پنل ادمین",
};

export default function AdminPaymentsPage() {
  return <PaymentsView />;
}
