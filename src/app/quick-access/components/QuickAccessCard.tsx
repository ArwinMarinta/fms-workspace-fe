import {
  ExternalLink,
  Globe,
} from "lucide-react";

import QuickAccessActions from "./QuickAccessActions";

import {
  QUICK_ACCESS_ICONS,
  QUICK_ACCESS_CATEGORIES,
} from "../constants/quick-access.constants";

import type {
  QuickAccessCardProps,
} from "../types/quick-access.types";

export default function QuickAccessCard({
  item,
}: QuickAccessCardProps) {
  const Icon =
    QUICK_ACCESS_ICONS.find(
      (option) => option.value === item.icon,
    )?.icon ?? Globe;

  const category =
    QUICK_ACCESS_CATEGORIES.find(
      (option) => option.id === item.category_id,
    )?.label ?? `Category ${item.category_id}`;

  let hostname = "";
  let safeUrl = "";

  try {
    const parsedUrl = new URL(item.url);
    hostname = parsedUrl.hostname;

    if (["http:", "https:"].includes(parsedUrl.protocol)) {
      safeUrl = parsedUrl.href;
    }
  } catch {
    hostname = "Invalid URL";
  }

  return (
    <article className="flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-red-200 hover:shadow-md">
      {/* HEADER */}
      <div className="mb-4 flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-[#C7091C]">
          <Icon size={25} strokeWidth={1.8} />
        </div>

        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.is_active
              ? "bg-emerald-50 text-emerald-600"
              : "bg-gray-100 text-gray-500"
            }`}
        >
          {item.is_active ? "Active" : "Inactive"}
        </span>
      </div>

      {/* CONTENT */}
      <div className="flex-1">
        <p className="text-xs font-medium text-gray-500">
          {category}
        </p>

        <h3 className="mt-1 break-words text-base font-semibold text-gray-900">
          {item.name}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-gray-500">
          {item.description || "No description."}
        </p>

        {/* URL */}
        <div className="mt-4 flex min-w-0 items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-500">
          <Globe size={15} className="shrink-0" />

          <span className="truncate">
            {hostname}
          </span>
        </div>
      </div>

      {/* FOOTER */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
        {safeUrl && item.is_active ? (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C7091C] transition hover:text-[#900B12]"
          >
            <ExternalLink size={15} />
            Open
          </a>
        ) : (
          <span className="text-sm text-gray-400">
            Unavailable
          </span>
        )}

        <QuickAccessActions item={item} />
      </div>
    </article>
  );
}