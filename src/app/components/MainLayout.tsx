"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import ExistingMainLayout from "@/components/layouts/MainLayout";

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({
  children,
}: MainLayoutProps) {
  const pathname = usePathname();

  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <ExistingMainLayout>
      {children}
    </ExistingMainLayout>
  );
}