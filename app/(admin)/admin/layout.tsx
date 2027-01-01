import AdminShell from "./_components/AdminShell";
import ScrollToTop from "./_components/ScrollToTop";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminShell>
      <ScrollToTop />
      {children}
    </AdminShell>
  );
}
