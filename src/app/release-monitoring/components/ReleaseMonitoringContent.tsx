"use client";

import {
  useState,
  useRef,
  useEffect,
} from "react";

import {
  useRouter,
  usePathname,
} from "next/navigation";

import {
  Pencil,
  ExternalLink,
  Eye,
  Trash2,
} from "lucide-react";

import HeaderLayout from "@/components/layouts/HeaderLayout";

import DataTable, {
  type Column,
} from "@/components/ui/DataTable";

import StatusBadge from "@/components/ui/StatusBadge";

import ReleaseDrawer from "./ReleaseDrawer";
import ReleaseDetailDrawer from "./ReleaseDetailDrawer";
import ReleasePagination from "./ReleasePagination";

import {
  useReleaseActions,
} from "../hooks/useReleaseActions";

import {
  RELEASE_MASTER_DATA,
} from "../constants/release.constants";

import type {
  ReleaseTicket,
  ReleaseListParams,
  ReleasePageSize,
  ReleasePagination as PaginationData,
} from "../types/release.types";

import DeleteConfirmationModal from "@/components/ui/DeleteConfirmationModal";

// ==========================================
// PROPS
// ==========================================

interface ReleaseMonitoringContentProps {
  tickets: ReleaseTicket[];
  pagination: PaginationData;
  params: ReleaseListParams;
}

export default function ReleaseMonitoringContent({
  tickets,
  pagination,
  params,
}: ReleaseMonitoringContentProps) {
  const router = useRouter();
  const pathname = usePathname();

  // SEARCH STATE
  const [search, setSearch] = useState(
    params.search ?? "",
  );

  const searchTimer = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  // RELEASE ACTIONS
  const {
    drawerOpen,
    selectedTicket,

    detailOpen,
    selectedDetail,

    deleteOpen,
    selectedDelete,
    isDeleting,
    deleteError,

    isLoading,
    error,

    handleAdd,
    handleEdit,
    handleDetail,
    handleCloseDetail,
    handleCloseDrawer,
    handleSave,

    handleDelete,
    handleCloseDelete,
    handleConfirmDelete,
  } = useReleaseActions();

  // CLEAR DEBOUNCE
  useEffect(() => {
    return () => {
      if (searchTimer.current) {
        clearTimeout(searchTimer.current);
      }
    };
  }, []);

  // ==========================================
  // UPDATE QUERY PARAMETERS
  // ==========================================

  const updateParams = (
    updates: Partial<ReleaseListParams>,
  ) => {
    const nextParams = {
      ...params,
      ...updates,
    };

    const query = new URLSearchParams();

    query.set(
      "page",
      String(nextParams.page),
    );

    query.set(
      "limit",
      String(nextParams.limit),
    );

    if (nextParams.search?.trim()) {
      query.set(
        "search",
        nextParams.search.trim(),
      );
    }

    if (nextParams.release_status_id) {
      query.set(
        "release_status_id",
        String(
          nextParams.release_status_id,
        ),
      );
    }

    router.replace(
      `${pathname}?${query.toString()}`,
      {
        scroll: false,
      },
    );
  };

  const clearPendingSearch = () => {
    if (searchTimer.current) {
      clearTimeout(searchTimer.current);

      searchTimer.current = null;
    }
  };

  // SEARCH
  const handleSearch = (value: string) => {
    setSearch(value);

    clearPendingSearch();

    searchTimer.current = setTimeout(() => {
      updateParams({
        search: value,
        page: 1,
      });

      searchTimer.current = null;
    }, 400);
  };

  // FILTER STATUS
  const handleStatusChange = (
    value: string,
  ) => {
    clearPendingSearch();

    updateParams({
      release_status_id: value
        ? Number(value)
        : undefined,

      search,
      page: 1,
    });
  };

  // CHANGE PAGE
  const handlePageChange = (
    page: number,
  ) => {
    clearPendingSearch();

    updateParams({
      page,
      search,
    });
  };

  // CHANGE LIMIT
  const handleLimitChange = (
    limit: ReleasePageSize,
  ) => {
    clearPendingSearch();

    updateParams({
      limit,
      page: 1,
      search,
    });
  };

  // RENDER STATUS
  const renderStatus = (
    value?: string,
  ) => {
    return value ? (
      <StatusBadge status={value} />
    ) : (
      "-"
    );
  };

  // ==========================================
  // TABLE COLUMNS
  // ==========================================

  const columns: Column<ReleaseTicket>[] = [
    {
      key: "number",
      label: "No",

      render: (_, index) =>
        (pagination.page - 1) *
        pagination.limit +
        index +
        1,
    },

    {
      key: "releaseDate",
      label: "Release Date",

      className: "whitespace-nowrap",

      render: (row) =>
        row.releaseDate || "-",
    },

    {
      key: "source",
      label: "Source",

      render: (row) =>
        row.source || "-",
    },

    {
      key: "ticketId",
      label: "Ticket ID",

      render: (row) =>
        /^https?:\/\//i.test(
          row.ticketLink,
        ) ? (
          <a
            href={row.ticketLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 whitespace-nowrap font-medium text-[#C7091C]"
          >
            {row.ticketId}

            <ExternalLink size={12} />
          </a>
        ) : (
          row.ticketId || "-"
        ),
    },

    {
      key: "title",
      label: "Ticket Title",

      className: "min-w-[320px]",

      render: (row) =>
        row.title || "-",
    },

    {
      key: "sprint",
      label: "Sprint",

      className: "whitespace-nowrap",


      render: (row) => (
        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
          {row.sprint?.replace(/^(ID:\s*|Sprint\s+)/i, "") || "-"}
        </span>
      ),
    },

    // MODULE
    {
      key: "module",
      label: "Module",

      className: "min-w-40",

      render: (row) =>
        row.module ? (
          <div className="flex flex-wrap gap-1.5">
            {row.module
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
              .map((module) => (
                <span
                  key={module}
                  className="rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-600"
                >
                  {module}
                </span>
              ))}
          </div>
        ) : (
          "-"
        ),
    },

    // REPOSITORY
    {
      key: "repository",
      label: "Repository",

      className: "min-w-32",

      render: (row) =>
        row.repository ? (
          <div className="flex flex-wrap gap-1.5">
            {row.repository
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
              .map((repository) => (
                <span
                  key={repository}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600"
                >
                  {repository}
                </span>
              ))}
          </div>
        ) : (
          "-"
        ),
    },

    // RELEASE TYPE
    {
      key: "releaseType",
      label: "Release Type",

      className: "min-w-32",

      render: (row) =>
        row.releaseType ? (
          <div className="flex flex-wrap gap-1.5">
            {row.releaseType
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
              .map((type) => (
                <span
                  key={type}
                  className="rounded-md bg-violet-50 px-2 py-1 text-xs font-medium text-violet-600"
                >
                  {type}
                </span>
              ))}
          </div>
        ) : (
          "-"
        ),
    },

    // DEVELOPER PIC
    {
      key: "developerPic",
      label: "Developer PIC",

      className: "min-w-40",

      render: (row) =>
        row.developerPic ? (
          <div className="flex flex-wrap gap-1.5">
            {row.developerPic
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
              .map((developer) => (
                <span
                  key={developer}
                  className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700"
                >
                  {developer}
                </span>
              ))}
          </div>
        ) : (
          "-"
        ),
    },

    // CUSTODIAN REQUEST
    {
      key: "priority",
      label: "Prioritas",

      render: (row) =>
        renderStatus(row.priority),
    },

    {
      key: "requestTo",
      label: "Request To",

      render: (row) =>
        row.requestTo || "-",
    },

    {
      key: "requestVia",
      label: "Request Via",

      render: (row) =>
        row.requestVia || "-",
    },

    // DIGITECH REVIEW
    {
      key: "reviewDate",
      label: "Tanggal Review Digitech",

      className: "whitespace-nowrap",

      render: (row) =>
        row.reviewDate || "-",
    },

    {
      key: "reviewerDigitech",
      label: "Reviewer Digitech",

      render: (row) =>
        row.reviewerDigitech || "-",
    },

    {
      key: "reviewStatusDigitech",
      label: "Status Review Digitech",

      render: (row) =>
        renderStatus(
          row.reviewStatusDigitech,
        ),
    },

    // RELEASE INFORMATION
    {
      key: "releasedBy",
      label: "Released By",

      render: (row) =>
        row.releasedBy || "-",
    },

    {
      key: "qaStatus",
      label: "QA Status",

      render: (row) =>
        renderStatus(row.qaStatus),
    },

    {
      key: "releaseStatus",
      label: "Release Status",

      render: (row) =>
        renderStatus(
          row.releaseStatus,
        ),
    },

    // ACTION
    {
      key: "action",
      label: "Action",

      render: (row) => (
        <div className="flex items-center gap-1">
          {/* DETAIL */}
          <button
            type="button"
            disabled={
              isLoading || !row.apiId
            }
            onClick={() =>
              handleDetail(row)
            }
            title="Detail Ticket"
            aria-label="Detail Ticket"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Eye size={16} />
          </button>

          {/* EDIT */}
          <button
            type="button"
            disabled={
              isLoading || !row.apiId
            }
            onClick={() =>
              handleEdit(row)
            }
            title="Edit Ticket"
            aria-label="Edit Ticket"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-[#C7091C] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Pencil size={16} />
          </button>

          {/* DELETE */}
          <button
            type="button"
            disabled={isLoading || !row.apiId}
            onClick={() => handleDelete(row)}
            title="Delete Ticket"
            aria-label="Delete Ticket"
            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  // ==========================================
  // RENDER PAGE
  // ==========================================

  return (
    <>
      {/* HEADER */}
      <HeaderLayout
        title="Release Monitoring"
        description="Monitor deployment dan release tiket FMS."
        searchValue={search}
        onSearch={handleSearch}
        searchPlaceholder="Search ticket..."
        onAdd={() => {
          if (!isLoading) {
            handleAdd();
          }
        }}
        addLabel="Add Release"
        actions={
          <select
            aria-label="Release Status"
            value={
              params.release_status_id ??
              ""
            }
            onChange={(event) =>
              handleStatusChange(
                event.target.value,
              )
            }
            className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-[#C7091C] focus:ring-2 focus:ring-red-100"
          >
            <option value="">
              All Status
            </option>

            {RELEASE_MASTER_DATA[
              "Release Statuses"
            ].map((status) => (
              <option
                key={status.id}
                value={status.id}
              >
                {status.label}
              </option>
            ))}
          </select>
        }
      />

      {/* API ERROR */}
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {/* RELEASE TABLE */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <DataTable
          columns={columns}
          rows={tickets}
          rowKey={(row) => row.id}
        />

        {/* SERVER SIDE PAGINATION */}
        <ReleasePagination
          pagination={pagination}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
        />
      </div>

      {/* CREATE & EDIT DRAWER */}
      {drawerOpen && (
        <ReleaseDrawer
          key={
            selectedTicket?.id ??
            "create-release"
          }
          open={drawerOpen}
          ticket={selectedTicket}
          isLoading={isLoading}
          onClose={handleCloseDrawer}
          onSave={handleSave}
        />
      )}

      {/* DETAIL DRAWER */}
      {detailOpen && selectedDetail && (
        <ReleaseDetailDrawer
          key={selectedDetail.id}
          open={detailOpen}
          ticket={selectedDetail}
          onClose={handleCloseDetail}
        />
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {selectedDelete && (
        <DeleteConfirmationModal
          open={deleteOpen}
          title="Delete Release?"
          description="Are you sure you want to delete this release record?"
          confirmLabel="Delete Release"
          isLoading={isDeleting}
          error={deleteError}
          onClose={handleCloseDelete}
          onConfirm={handleConfirmDelete}
        >
          <div className="space-y-2">
            <span className="inline-flex rounded-md border border-red-100 bg-red-50 px-2.5 py-1 text-xs font-bold text-[#C7091C]">
              {selectedDelete.ticketId}
            </span>

            <h3 className="text-sm font-semibold leading-relaxed text-slate-800">
              {selectedDelete.title}
            </h3>

            <p className="text-xs text-slate-500">
              {selectedDelete.releaseDate || "-"}
              {" · "}
              {selectedDelete.releaseTime || "-"}
              {" WITA"}
            </p>
          </div>
        </DeleteConfirmationModal>
      )}
    </>
  );
}