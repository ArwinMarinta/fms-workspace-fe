import { ExternalLink } from "lucide-react";

import DocumentationActions from "./DocumentationActions";

import {
  getDocumentationIcon,
  isValidDocumentationUrl,
} from "../helpers/documentation.helpers";

import {
  DOCUMENTATION_CATEGORIES,
  DOCUMENTATION_SOURCES,
} from "../constants/documentation.constants";

import type {
  DocumentationCardProps,
} from "../types/documentation.types";

export default function DocumentationCard({
  document,
}: DocumentationCardProps) {
  const Icon = getDocumentationIcon(
    document.document_url,
  );

  const validUrl = isValidDocumentationUrl(
    document.document_url,
  );

  const categoryName =
    DOCUMENTATION_CATEGORIES.find(
      (category) => category.id === document.category_id,
    )?.name ?? `Category #${document.category_id}`;

  const sourceName =
    DOCUMENTATION_SOURCES.find(
      (source) => source.id === document.source_id,
    )?.name ?? `Source #${document.source_id}`;

  return (
    <article className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-red-200 hover:shadow-lg">

      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-[#C7091C]">
          <Icon size={24} />
        </div>

        {/* Status */}
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${document.is_active
              ? "bg-green-50 text-green-700"
              : "bg-slate-100 text-slate-500"
            }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${document.is_active
                ? "bg-green-500"
                : "bg-slate-400"
              }`}
          />

          {document.is_active ? "Active" : "Inactive"}
        </span>
      </div>

      {/* Category & Source */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500">
          {categoryName}
        </span>

        <span className="h-1 w-1 rounded-full bg-slate-300" />

        <span className="text-xs font-medium text-slate-500">
          {sourceName}
        </span>
      </div>

      {/* Title */}
      <h3 className="mt-2 text-base font-semibold text-slate-900">
        {document.title}
      </h3>

      {/* Description */}
      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        {document.description || "No description available."}
      </p>

      {/* Tags */}
      {!!document.tags?.length && (
        <div className="mt-4 flex flex-wrap gap-2">
          {document.tags.map((tag, index) => (
            <span
              key={`${tag}-${index}`}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

          {/* Open Document */}
          {validUrl && (
            <a
              href={document.document_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm font-medium text-[#C7091C] transition hover:text-[#900B12] hover:underline"
            >
              <ExternalLink size={15} />

              Open Document
            </a>
          )}

          {/* Favorite, Edit & Delete */}
          <DocumentationActions
            document={document}
          />
        </div>
      </div>
    </article>
  );
}