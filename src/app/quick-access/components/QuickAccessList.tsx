import { Link2 } from "lucide-react";

import QuickAccessCard from "./QuickAccessCard";

import type {
  QuickAccessListProps,
} from "../types/quick-access.types";

export default function QuickAccessList({
  items,
}: QuickAccessListProps) {
  if (items.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white p-8">
        <Link2
          size={40}
          className="mb-3 text-gray-400"
        />

        <h3 className="font-semibold text-gray-900">
          No Quick Access Found
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Belum ada quick access yang tersedia.
        </p>
      </div>
    );
  }

  const sortedItems = [...items].sort(
    (a, b) =>
      Number(b.is_favorite) - Number(a.is_favorite) ||
      a.sort_order - b.sort_order,
  );

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {sortedItems.map((item) => (
        <QuickAccessCard
          key={item.id}
          item={item}
        />
      ))}
    </div>
  );
}