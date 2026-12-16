import { FolderOpen } from "lucide-react";

import DocumentationCard from "./DocumentationCard";

import type {
  DocumentationListProps,
} from "../types/documentation.types";

export default function DocumentationList({
  documents,
}: DocumentationListProps) {
  if (documents.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white p-8">
        <FolderOpen
          size={40}
          className="mb-3 text-gray-400"
        />

        <h3 className="font-semibold text-gray-900">
          No Documentation Found
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Belum ada dokumentasi yang tersedia.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {documents.map((document) => (
        <DocumentationCard
          key={document.id}
          document={document}
        />
      ))}
    </div>
  );
}