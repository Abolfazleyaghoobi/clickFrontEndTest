import NotificationList from "./_components/NotificationList";

export default function NotificationsPage() {
  return (
    <main className="min-h-[100dvh] bg-background">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 pb-24 sm:px-6">
        <NotificationList />
      </div>
    </main>
  );
}
