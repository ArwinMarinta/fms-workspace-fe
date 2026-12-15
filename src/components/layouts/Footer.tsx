"use client";

import { useEffect, useState } from "react";

export default function Footer() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 bg-white px-6 py-4 text-xs text-gray-500">
      <span>
        © {year} FMS Workspace.
      </span>

      <span>Personal Workspace · Project BIB</span>
    </footer>
  );
}