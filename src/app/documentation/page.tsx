import HeaderLayout from "@/components/layouts/HeaderLayout";

import DocumentationList from "./components/DocumentationList";
import DocumentationActions from "./components/DocumentationActions";

import {
  documentationService,
} from "./services/documentation.service";

export const dynamic = "force-dynamic";

export default async function DocumentationPage() {
  const response = await documentationService.findAll({
    page: 1,
    limit: 10,
  });

  const { items, pagination } = response.data;

  return (
    <>
      <HeaderLayout
        title="Documentation"
        description="Technical dan administrative documentation."
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          Total {pagination.total} documentation
        </p>

        <DocumentationActions />
      </div>

      <DocumentationList documents={items} />
    </>
  );
}