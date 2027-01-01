type InitialNotification = {
  id: string;
  type: string;
  title: string;
  description: string;
  createdAt: string;
  isRead: boolean;
  href: string;
};

export const INITIAL_NOTIFICATIONS: InitialNotification[] = [
  {
    id: "notification-1",
    type: "message",
    title: "پیام جدید داری",
    description: "یک پیام جدید برای شما ارسال شده است.",
    createdAt: "همین الان",
    isRead: false,
    href: "/messages",
  },
  {
    id: "notification-2",
    type: "course",
    title: "دوره جدید منتشر شد",
    description: "یک دوره جدید به کلیک یونیورس اضافه شده است.",
    createdAt: "۲ ساعت پیش",
    isRead: false,
    href: "/courses",
  },
  {
    id: "notification-3",
    type: "system",
    title: "به کلیک یونیورس خوش آمدید",
    description: "حساب کاربری شما با موفقیت ایجاد شد.",
    createdAt: "دیروز",
    isRead: true,
    href: "/",
  },
];
