import SubmissionsHeader from "./_components/SubmissionsHeader";
import SubmissionsPageClient from "./_components/SubmissionsPageClient";

export default function SubmissionsPage() {
  return (
    <main className="p-4 md:p-6">
      <SubmissionsHeader />
      <SubmissionsPageClient />
    </main>
  );
}
