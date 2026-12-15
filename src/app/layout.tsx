import type { Metadata } from "next";
import MainLayout from "./components/MainLayout";
import "./globals.css";

export const metadata: Metadata = {
  title: "FMS Workspace",
  description: "Personal FMS Project Monitoring",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>
        <MainLayout>{children}</MainLayout>
      </body>
    </html>
  );
}