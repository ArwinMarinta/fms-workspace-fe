"use client";

import { Menu } from "lucide-react";

interface NavbarProps {
  onToggleMobile: () => void;
}

export default function Navbar({
  onToggleMobile,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleMobile}
          aria-label="Open sidebar"
          className="text-gray-600 md:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-900">
            FMS Workspace
          </span>

          <span className="text-gray-300">/</span>

          <span className="text-sm text-gray-500">
            Project BIB
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100 text-sm font-semibold text-[#C7091C]">
          A
        </div>
      </div>
    </header>
  );
}