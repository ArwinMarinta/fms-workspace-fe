import type { ReactNode } from "react";
import { Search, Plus } from "lucide-react";

interface HeaderLayoutProps {
  title: string;
  description?: string;
  searchValue?: string;
  searchPlaceholder?: string;
  onSearch?: (value: string) => void;
  onAdd?: () => void;
  addLabel?: string;
  actions?: ReactNode;
}

export default function HeaderLayout({
  title,
  description,
  searchValue = "",
  searchPlaceholder = "Search...",
  onSearch,
  onAdd,
  addLabel = "Tambah Data",
  actions,
}: HeaderLayoutProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {title}
        </h1>

        {description && (
          <p className="mt-1 text-sm text-gray-500">
            {description}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {onSearch && (
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-10 rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-[#C7091C]"
            />
          </div>
        )}

        {actions}

        {onAdd && (
          <button
            onClick={onAdd}
            className="flex h-10 items-center gap-2 rounded-lg bg-[#C7091C] px-4 text-sm font-medium text-white hover:bg-[#900B12]"
          >
            <Plus size={17} />
            {addLabel}
          </button>
        )}
      </div>
    </div>
  );
}