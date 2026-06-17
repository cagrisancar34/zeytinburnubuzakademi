import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Panel",
  description: "Supabase tabanli operasyon ve yayin yonetimi.",
};

export default function AdminPanelLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
