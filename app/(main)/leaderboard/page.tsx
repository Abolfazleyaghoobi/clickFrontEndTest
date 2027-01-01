import LeaderboardHeader from "./_components/LeaderboardHeader";
import LeaderboardList from "./_components/LeaderboardList";

export default function LeaderboardPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pb-28 pt-8 sm:px-6 sm:pb-16 sm:pt-12">
      <LeaderboardHeader />
      <LeaderboardList />
    </main>
  );
}
