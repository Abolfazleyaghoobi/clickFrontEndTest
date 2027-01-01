export type NotificationAudience = "all" | "user";

export interface Notification {
  id: string;
  type: string;
  title: string;
  description: string;
  createdAt: string;
  isRead: boolean;
  href: string;
}

export interface NotificationListItem {
  id: string;
  type: string;
  audienceType: NotificationAudience;
  isRead: boolean;
  description?: string;
}

export interface NotificationTextBlock {
  type: "text";
  value: string;
}

export interface NotificationImageBlock {
  type: "image";
  url: string;
  alt?: string;
}

export type NotificationContentBlock =
  | NotificationTextBlock
  | NotificationImageBlock;

export interface NotificationDetail {
  id: string;
  sender_name: string;
  title: string;
  content: NotificationContentBlock[];
  audience_type: NotificationAudience;
  created_by: string;
  created_at: string;
  deleted_at: string | null;
}

export interface NotificationsResponse {
  notifications: NotificationListItem[];
  user: NotificationListItem[];
}
