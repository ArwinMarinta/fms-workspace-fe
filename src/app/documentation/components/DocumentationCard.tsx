import { ExternalLink, Star } from "lucide-react";

import {
  getDocumentationIcon,
  isValidDocumentationUrl,
} from "../helpers/documentation.helpers";

import type {
  DocumentationCardProps,
} from "../types/documentation.types";

export default function DocumentationCard({
  document,
}: DocumentationCardProps) {
  const Icon = getDocumentationIcon(document.document_url);

  const validUrl = isValidDocumentationUrl(
    document.document_url,
  );

  return (
    <a
      href={validUrl ? document.document_url : undefined}
      target="_blank"
      rel="noopener noreferrer"
      aria-disabled={!validUrl}
      className="group rounded-xl border border-gray-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:shadow-md"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="rounded-lg bg-red-50 p-3 text-[#C7091C]">
          <Icon size={24} />
        </div>

        <div className="flex items-center gap-3">
          {document.is_favorite && (
            <Star
              size={17}
              className="fill-amber-400 text-amber-400"
            />
          )}

          <ExternalLink
            size={17}
            className="text-gray-400 transition-colors group-hover:text-[#C7091C]"
          />
        </div>
      </div>

      <p className="text-xs text-gray-500">
        Category #{document.category_id}
      </p>

      <h3 className="mt-1 font-semibold text-gray-900">
        {document.title}
      </h3>

      <p className="mt-2 text-sm text-gray-500">
        {document.description}
      </p>

      {document.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {document.tags.map((tag, index) => (
            <span
              key={`${tag}-${index}`}
              className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </a>
  );
}