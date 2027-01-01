import NotificationEditorPageClient from "../../_components/NotificationEditorPageClient";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditNotificationPage({ params }: Props) {
  const { id } = await params;

  return <NotificationEditorPageClient id={id} />;
}
