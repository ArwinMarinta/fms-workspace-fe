"use client";

import { useState } from "react";
import { Pencil, ExternalLink, Eye } from "lucide-react";

import HeaderLayout from "@/components/layouts/HeaderLayout";
import DataTable, { type Column } from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";

import ReleaseDrawer from "./components/ReleaseDrawer";
import ReleaseDetailDrawer from "./components/ReleaseDetailDrawer";

import useLocalStorage from "@/hooks/useLocalStorage";
import { dummyReleaseTickets } from "@/constants/releaseData";
import type { ReleaseTicket } from "@/types/release";

export default function ReleaseMonitoringPage() {
  const [tickets, setTickets] = useLocalStorage(
    "fms-release-tickets",
    dummyReleaseTickets
  );

  // Create & Edit Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] =
    useState<ReleaseTicket | null>(null);

  // Detail Drawer
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedDetail, setSelectedDetail] =
    useState<ReleaseTicket | null>(null);

  // Search & Filter
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const handleAdd = () => {
    setSelectedTicket(null);
    setDrawerOpen(true);
  };

  const handleEdit = (ticket: ReleaseTicket) => {
    setDetailOpen(false);
    setSelectedDetail(null);

    setSelectedTicket(ticket);
    setDrawerOpen(true);
  };

  const handleDetail = (ticket: ReleaseTicket) => {
    setSelectedDetail(ticket);
    setDetailOpen(true);
  };

  const handleCloseDetail = () => {
    setDetailOpen(false);
    setSelectedDetail(null);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setSelectedTicket(null);
  };

  const handleSave = (releaseTickets: ReleaseTicket[]) => {
    // Validasi duplikasi Ticket ID dalam satu aktivitas release
    const ticketCodes = releaseTickets.map((ticket) =>
      ticket.ticketId.trim().toUpperCase()
    );

    if (new Set(ticketCodes).size !== ticketCodes.length) {
      alert("Terdapat Ticket ID yang sama.");
      return;
    }

    // Validasi duplikasi dengan data existing
    const duplicate = releaseTickets.find((newTicket) =>
      tickets.some(
        (item) =>
          item.ticketId.trim().toUpperCase() ===
          newTicket.ticketId.trim().toUpperCase() &&
          item.id !== newTicket.id
      )
    );

    if (duplicate) {
      alert(`Ticket ID ${duplicate.ticketId} sudah tersedia.`);
      return;
    }

    setTickets((previous) => {
      // Edit: update satu tiket
      if (selectedTicket) {
        const updatedTicket = releaseTickets[0];

        if (!updatedTicket) return previous;

        return previous.map((item) =>
          item.id === updatedTicket.id
            ? { ...item, ...updatedTicket }
            : item
        );
      }

      // Create: insert satu atau beberapa tiket
      return [...previous, ...releaseTickets];
    });

    setDrawerOpen(false);
    setSelectedTicket(null);
  };

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch = Object.values(ticket)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      !status || ticket.releaseStatus === status;

    return matchesSearch && matchesStatus;
  });

  const columns: Column<ReleaseTicket>[] = [
    {
      key: "number",
      label: "No",
      render: (_, index) => index + 1,
    },
    {
      key: "releaseDate",
      label: "Release Date",
      className: "whitespace-nowrap",
      render: (row) => row.releaseDate || "-",
    },
    {
      key: "source",
      label: "Source",
      render: (row) => row.source || "-",
    },
    {
      key: "ticketId",
      label: "Ticket ID",
      render: (row) =>
        row.ticketLink ? (
          <a
            href={row.ticketLink}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 whitespace-nowrap font-medium text-[#C7091C]"
          >
            {row.ticketId}
            <ExternalLink size={12} />
          </a>
        ) : (
          row.ticketId
        ),
    },
    {
      key: "title",
      label: "Ticket Title",
      className: "min-w-[320px]",
      render: (row) => row.title || "-",
    },
    {
      key: "module",
      label: "Module",
      render: (row) => row.module || "-",
    },
    {
      key: "repository",
      label: "Repository",
      render: (row) => row.repository || "-",
    },
    {
      key: "releaseType",
      label: "Release Type",
      render: (row) => row.releaseType || "-",
    },
    // Release Information
    {
      key: "developerPic",
      label: "Developer PIC",
      render: (row) => row.developerPic || "-",
    },
    // Custodian Request
    {
      key: "priority",
      label: "Prioritas",
      render: (row) =>
        row.priority ? (
          <StatusBadge status={row.priority} />
        ) : (
          "-"
        ),
    },
    {
      key: "requestTo",
      label: "Request To",
      render: (row) => row.requestTo || "-",
    },
    {
      key: "requestVia",
      label: "Request Via",
      render: (row) => row.requestVia || "-",
    },

    // Digitech Review
    {
      key: "reviewDate",
      label: "Tanggal Review Digitech",
      className: "whitespace-nowrap",
      render: (row) => row.reviewDate || "-",
    },
    {
      key: "reviewerDigitech",
      label: "Reviewer Digitech",
      render: (row) => row.reviewerDigitech || "-",
    },
    {
      key: "reviewStatusDigitech",
      label: "Status Review Digitech",
      render: (row) =>
        row.reviewStatusDigitech ? (
          <StatusBadge
            status={row.reviewStatusDigitech}
          />
        ) : (
          "-"
        ),
    },
    {
      key: "releasedBy",
      label: "Released By",
      render: (row) => row.releasedBy || "-",
    },
    {
      key: "releaseStatus",
      label: "Release Status",
      render: (row) =>
        row.releaseStatus ? (
          <StatusBadge status={row.releaseStatus} />
        ) : (
          "-"
        ),
    },

    // Action
    {
      key: "action",
      label: "Action",
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleDetail(row)}
            title="Detail Ticket"
            aria-label="Detail Ticket"
            className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
          >
            <Eye size={16} />
          </button>

          <button
            type="button"
            onClick={() => handleEdit(row)}
            title="Edit Ticket"
            aria-label="Edit Ticket"
            className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-[#C7091C]"
          >
            <Pencil size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <HeaderLayout
        title="Release Monitoring"
        description="Monitor deployment dan release tiket FMS."
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search ticket..."
        onAdd={handleAdd}
        addLabel="Add Release"
        actions={
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#C7091C]"
          >
            <option value="">All Status</option>

            {[
              ...new Set(
                tickets.map((item) => item.releaseStatus)
              ),
            ]
              .filter(Boolean)
              .map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
          </select>
        }
      />

      {/* Release Ticket Table */}
      <DataTable
        columns={columns}
        rows={filteredTickets}
        rowKey={(row) => row.id}
      />

      {/* Create & Edit Drawer */}
      {drawerOpen && (
        <ReleaseDrawer
          key={selectedTicket?.id || "create-release"}
          open={drawerOpen}
          ticket={selectedTicket}
          onClose={handleCloseDrawer}
          onSave={handleSave}
        />
      )}

      {/* Detail Drawer */}
      {detailOpen && selectedDetail && (
        <ReleaseDetailDrawer
          open={detailOpen}
          ticket={selectedDetail}
          onClose={handleCloseDetail}
        />
      )}
    </>
  );
}