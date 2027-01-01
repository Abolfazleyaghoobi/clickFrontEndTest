import NotificationDetail from "../_components/NotificationDetail";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function NotificationDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <main className="min-h-[100dvh] bg-background">
      <div className="mx-auto w-full max-w-4xl px-4 py-7 pb-24 sm:px-6 sm:py-9">
        <NotificationDetail notificationId={id} />
      </div>
    </main>
  );
}
