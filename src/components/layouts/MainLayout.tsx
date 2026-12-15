"use client";

import type { ReactNode } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";
import useMainLayout from "@/hooks/useMainLayout";

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({
  children,
}: MainLayoutProps) {
  const {
    collapsed,
    mobileOpen,
    toggleSidebar,
    toggleMobileSidebar,
    closeMobileSidebar,
  } = useMainLayout();

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggle={toggleSidebar}
        onCloseMobile={closeMobileSidebar}
      />

      <div
        className={`
          flex min-h-screen flex-col
          transition-all duration-300
          ${collapsed ? "md:ml-20" : "md:ml-64"}
        `}
      >
        <Navbar onToggleMobile={toggleMobileSidebar} />

        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}