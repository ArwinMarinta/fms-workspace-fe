import {
  ExternalLink,
  Link2,
  GitBranch,
  GitFork,
  Database,
  Server,
  Globe,
  FileText,
  FileSpreadsheet,
  Folder,
  Code2,
  Terminal,
  Monitor,
  LayoutDashboard,
  Star,
  type LucideIcon,
} from "lucide-react";

import type {
  QuickAccessProps,
} from "./types/dashboard.types";

// ==========================================
// ICON CONFIGURATION
// ==========================================

const iconMap: Record<
  string,
  LucideIcon
> = {
  "git-branch": GitBranch,
  "git-fork": GitFork,
  database: Database,
  server: Server,
  globe: Globe,
  "file-text": FileText,
  "file-spreadsheet": FileSpreadsheet,
  folder: Folder,
  code: Code2,
  "code-2": Code2,
  terminal: Terminal,
  monitor: Monitor,
  "layout-dashboard": LayoutDashboard,
  "link-2": Link2,
};

// ==========================================
// ICON COLOR CONFIGURATION
// ==========================================

const iconColors: Record<
  string,
  string
> = {
  "git-branch": "bg-orange-50 text-orange-600",
  "git-fork": "bg-orange-50 text-orange-600",

  database: "bg-blue-50 text-blue-600",

  server: "bg-violet-50 text-violet-600",

  globe: "bg-sky-50 text-sky-600",

  "file-text": "bg-slate-100 text-slate-600",

  "file-spreadsheet": "bg-green-50 text-green-600",

  folder: "bg-amber-50 text-amber-600",

  code: "bg-indigo-50 text-indigo-600",

  "code-2": "bg-indigo-50 text-indigo-600",

  terminal: "bg-slate-100 text-slate-700",

  monitor: "bg-cyan-50 text-cyan-600",

  "layout-dashboard": "bg-purple-50 text-purple-600",

  "link-2": "bg-red-50 text-[#C7091C]",
};

// ==========================================
// COMPONENT
// ==========================================

export default function QuickAccess({
  items,
}: QuickAccessProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">

      {/* Header */}
      <div className="mb-5 flex items-start gap-3">
        <div className="rounded-lg bg-red-50 p-2.5 text-[#C7091C]">
          <Link2 size={19} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-gray-900">
            Quick Access
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Akses cepat tools dan dokumen project.
          </p>
        </div>

        <span className="rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-medium text-gray-500">
          {items.length}
        </span>
      </div>

      {/* Empty State */}
      {items.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/50 px-4 py-8 text-center">
          <Link2
            size={28}
            className="mb-3 text-gray-400"
          />

          <p className="text-sm font-medium text-gray-700">
            No Quick Access
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Belum ada quick access aktif.
          </p>
        </div>
      )}

      {/* Quick Access List */}
      <div className="space-y-3">
        {items.map((item) => {
          const iconKey =
            item.icon
              ?.trim()
              .toLowerCase() ||
            "link-2";

          const Icon =
            iconMap[iconKey] || Link2;

          const color =
            iconColors[iconKey] ||
            "bg-red-50 text-[#C7091C]";

          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-xl border border-gray-100 p-3 transition-all duration-200 hover:border-red-200 hover:bg-red-50/30 hover:shadow-sm"
            >
              {/* Icon */}
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${color}`}
              >
                <Icon
                  size={20}
                  strokeWidth={1.8}
                />
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate text-sm font-semibold text-gray-800 transition-colors group-hover:text-[#C7091C]">
                    {item.name}
                  </h3>

                  {item.is_favorite && (
                    <Star
                      size={12}
                      aria-label="Favorite"
                      className="shrink-0 fill-amber-400 text-amber-400"
                    />
                  )}
                </div>

                {item.description && (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-500">
                    {item.description}
                  </p>
                )}
              </div>

              {/* External Link */}
              <ExternalLink
                size={15}
                className="shrink-0 text-gray-400 transition-colors group-hover:text-[#C7091C]"
              />
            </a>
          );
        })}
      </div>
    </section>
  );
}