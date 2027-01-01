import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Click University",
  description: "کلیک، دانشگاهِ عصرِ مدرن.",
  icons: {
    icon: "/logo.jpc",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl">
      <body className="antialiased">{children}</body>
    </html>
  );
}
