export const dynamic = "force-dynamic";
import HeaderLayout from "@/components/layouts/HeaderLayout";
import { documentationService } from "./services/documentation.service";
import DocumentationList from "./components/DocumentationList";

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

      <div className="mb-4 text-sm text-gray-500">
        Total {pagination.total} documentation
      </div>

      <DocumentationList documents={items} />
    </>
  );
}