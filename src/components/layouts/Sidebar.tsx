"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { navigation } from "@/config/navigation";

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggle: () => void;
  onCloseMobile: () => void;
}

export default function Sidebar({
  collapsed,
  mobileOpen,
  onToggle,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50 h-screen
          flex flex-col border-r border-gray-200 bg-white
          transition-all duration-300
          ${collapsed ? "md:w-20" : "md:w-64"}
          w-64
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        <div className="flex h-20 items-center gap-3 border-b border-gray-100 px-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C7091C] text-xl font-bold text-white">
            M
          </div>

          <div className={collapsed ? "md:hidden" : ""}>
            <h1 className="text-sm font-bold tracking-wide text-gray-900">
              MINERGO
            </h1>
            <p className="text-xs text-gray-500">
              Personal Workspace
            </p>
          </div>

          <button
            onClick={onCloseMobile}
            className="ml-auto md:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <button
          onClick={onToggle}
          aria-label="Toggle sidebar"
          className="absolute -right-3 top-24 hidden h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm md:flex"
        >
          {collapsed ? (
            <ChevronRight size={14} />
          ) : (
            <ChevronLeft size={14} />
          )}
        </button>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={`
                  flex items-center gap-3 rounded-lg
                  px-3 py-3 text-sm font-medium
                  transition-colors
                  ${isActive
                    ? "bg-red-50 text-[#C7091C]"
                    : "text-gray-600 hover:bg-gray-100"
                  }
                `}
              >
                <Icon size={19} className="shrink-0" />

                <span className={collapsed ? "md:hidden" : ""}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 border-t border-gray-100 p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 font-semibold text-[#C7091C]">
            A
          </div>

          <div className={collapsed ? "md:hidden" : ""}>
            <p className="text-sm font-semibold text-gray-800">
              Arwin
            </p>
            <p className="text-xs text-gray-500">
              FMS · Project BIB
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}