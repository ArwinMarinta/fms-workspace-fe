"use client";

import { useState } from "react";

import {
  Eye,
  Pencil,
  CalendarDays,
  Server,
  HardDrive,
  TrendingUp,
} from "lucide-react";

import HeaderLayout from "@/components/layouts/HeaderLayout";
import DataTable, {
  type Column,
} from "@/components/ui/DataTable";

import Drawer from "@/components/ui/Drawer";
import StatusBadge from "@/components/ui/StatusBadge";

import WeeklyStorageDrawer from "./components/WeeklyStorageDrawer";

import useLocalStorage from "@/hooks/useLocalStorage";

import {
  masterStorages,
  dummyWeeklyStorages,
  type WeeklyStorage,
} from "@/constants/storageData";

import { dummyMasterWeeks } from "@/constants/weekData";

import {
  formatWeek,
  formatWeekDate,
  getWeekRange,
} from "@/helpers/week";

import {
  calculateAvailable,
  calculateUsage,
  getStorageStatus,
  formatNumber,
} from "@/helpers/storage";

const periodKey = (year: number, week: number) =>
  year * 100 + week;

export default function WeeklyStoragePage() {
  const [reports, setReports] = useLocalStorage(
    "fms-weekly-storage",
    dummyWeeklyStorages
  );

  // Master Data Storage
  const [storages] = useLocalStorage(
    "fms-master-storages",
    masterStorages
  );

  // Master Data Weeks
  const [weeks] = useLocalStorage(
    "fms-master-weeks",
    dummyMasterWeeks
  );

  const [search, setSearch] = useState("");

  const [drawerOpen, setDrawerOpen] =
    useState(false);

  const [selectedReport, setSelectedReport] =
    useState<WeeklyStorage | null>(null);

  const [detailOpen, setDetailOpen] =
    useState(false);

  const [selectedDetail, setSelectedDetail] =
    useState<WeeklyStorage | null>(null);

  const sortedReports = [...reports].sort(
    (a, b) =>
      periodKey(b.year, b.week) -
      periodKey(a.year, a.week)
  );

  const latest = sortedReports[0];

  const filteredReports = sortedReports.filter(
    (item) =>
      `${formatWeek(item.week)} ${item.year} ${item.remarks}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const latestTotal =
    latest?.items.reduce(
      (sum, item) => sum + item.total,
      0
    ) || 0;

  const latestUsed =
    latest?.items.reduce(
      (sum, item) => sum + item.used,
      0
    ) || 0;

  const handleAdd = () => {
    setSelectedReport(null);
    setDrawerOpen(true);
  };

  const handleEdit = (report: WeeklyStorage) => {
    setDetailOpen(false);
    setSelectedDetail(null);

    setSelectedReport(report);
    setDrawerOpen(true);
  };

  const handleDetail = (report: WeeklyStorage) => {
    setSelectedDetail(report);
    setDetailOpen(true);
  };

  const handleSave = (report: WeeklyStorage) => {
    const duplicate = reports.some(
      (item) =>
        item.year === report.year &&
        item.week === report.week &&
        item.id !== report.id
    );

    if (duplicate) {
      alert("Periode monitoring sudah tersedia.");
      return;
    }

    setReports((previous) =>
      selectedReport
        ? previous.map((item) =>
          item.id === report.id ? report : item
        )
        : [...previous, report]
    );

    setDrawerOpen(false);
    setSelectedReport(null);
  };

  const getReportRange = (report: WeeklyStorage) => {
    const masterWeek = weeks.find(
      (week) =>
        week.id === report.weekId ||
        (
          week.year === report.year &&
          week.week === report.week
        )
    );

    // Backward compatibility with existing dummy data
    const fallback = getWeekRange(
      report.year,
      report.week
    );

    return {
      startDate:
        report.startDate ||
        masterWeek?.startDate ||
        fallback.startDate,

      endDate:
        report.endDate ||
        masterWeek?.endDate ||
        fallback.endDate,
    };
  };

  const columns: Column<WeeklyStorage>[] = [
    {
      key: "no",
      label: "No",
      render: (_, index) => index + 1,
    },
    {
      key: "week",
      label: "Weekly Period",
      render: (row) => (
        <span className="whitespace-nowrap font-semibold text-[#C7091C]">
          {formatWeek(row.week)} - {row.year}
        </span>
      ),
    },
    {
      key: "startDate",
      label: "Start Date",
      render: (row) =>
        formatWeekDate(
          getReportRange(row).startDate
        ),
    },
    {
      key: "endDate",
      label: "End Date",
      render: (row) =>
        formatWeekDate(
          getReportRange(row).endDate
        ),
    },
    {
      key: "items",
      label: "Storage Items",
      render: (row) => `${row.items.length} Items`,
    },
    {
      key: "total",
      label: "Total Capacity (GB)",
      render: (row) =>
        formatNumber(
          row.items.reduce(
            (sum, item) => sum + item.total,
            0
          )
        ),
    },
    {
      key: "used",
      label: "Used Capacity (GB)",
      render: (row) =>
        formatNumber(
          row.items.reduce(
            (sum, item) => sum + item.used,
            0
          )
        ),
    },
    {
      key: "available",
      label: "Available (GB)",
      render: (row) =>
        formatNumber(
          row.items.reduce(
            (sum, item) =>
              sum + calculateAvailable(
                item.total,
                item.used
              ),
            0
          )
        ),
    },
    {
      key: "usage",
      label: "Usage (%)",
      render: (row) => {
        const total = row.items.reduce(
          (sum, item) => sum + item.total,
          0
        );

        const used = row.items.reduce(
          (sum, item) => sum + item.used,
          0
        );

        return `${calculateUsage(total, used).toFixed(1)}%`;
      },
    },
    {
      key: "remarks",
      label: "Remarks",
      className: "min-w-[200px]",
      render: (row) => row.remarks || "-",
    },
    {
      key: "action",
      label: "Action",
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleDetail(row)}
            title="Detail Storage"
            aria-label="Detail Storage"
            className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
          >
            <Eye size={16} />
          </button>

          <button
            type="button"
            onClick={() => handleEdit(row)}
            title="Edit Storage"
            aria-label="Edit Storage"
            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-[#C7091C]"
          >
            <Pencil size={16} />
          </button>
        </div>
      ),
    },
  ];

  const summaryCards = [
    {
      label: "Latest Monitoring",
      value: latest
        ? `${formatWeek(latest.week)} - ${latest.year}`
        : "-",
      description: "Periode monitoring terakhir",
      icon: CalendarDays,
    },
    {
      label: "Storage Items",
      value: String(latest?.items.length || 0),
      description: "Storage pada periode terakhir",
      icon: Server,
    },
    {
      label: "Total Capacity",
      value: `${formatNumber(latestTotal)} GB`,
      description: "Total kapasitas seluruh storage",
      icon: HardDrive,
    },
    {
      label: "Overall Usage",
      value: `${calculateUsage(
        latestTotal,
        latestUsed
      ).toFixed(1)}%`,
      description: "Persentase penggunaan gabungan",
      icon: TrendingUp,
    },
  ];

  return (
    <>
      <HeaderLayout
        title="Weekly Storage Monitoring"
        description="Monitor kapasitas, penggunaan, dan pertumbuhan storage server setiap minggu."
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search weekly period..."
        onAdd={handleAdd}
        addLabel="Add Weekly Storage"
      />

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {item.label}
                </p>

                <div className="rounded-lg bg-red-50 p-2.5 text-[#C7091C]">
                  <Icon size={19} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                {item.value}
              </h2>

              <p className="mt-2 text-xs text-slate-400">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Weekly Storage Table */}
      <DataTable
        columns={columns}
        rows={filteredReports}
        rowKey={(row) => row.id}
      />

      {/* Create & Edit Drawer */}
      {drawerOpen && (
        <WeeklyStorageDrawer
          key={selectedReport?.id || "create"}
          open={drawerOpen}
          report={selectedReport}
          reports={reports}
          weeks={weeks}
          storages={storages}
          onClose={() => setDrawerOpen(false)}
          onSave={handleSave}
        />
      )}

      {/* Detail Drawer */}
      {detailOpen && selectedDetail && (
        <Drawer
          open={detailOpen}
          title="Weekly Storage Detail"
          description={`${formatWeek(
            selectedDetail.week
          )} - ${selectedDetail.year}`}
          width="max-w-4xl"
          onClose={() => setDetailOpen(false)}
          footer={
            <div className="flex justify-end gap-3">
              <button
                onClick={() =>
                  setDetailOpen(false)
                }
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm"
              >
                Close
              </button>

              <button
                onClick={() =>
                  handleEdit(selectedDetail)
                }
                className="rounded-lg bg-[#C7091C] px-4 py-2.5 text-sm font-medium text-white"
              >
                Edit
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h2 className="text-xl font-bold text-[#C7091C]">
                {formatWeek(selectedDetail.week)} -{" "}
                {selectedDetail.year}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {formatWeekDate(
                  getReportRange(selectedDetail).startDate
                )}{" "}
                —{" "}
                {formatWeekDate(
                  getReportRange(selectedDetail).endDate
                )}
              </p>
            </div>

            {selectedDetail.items.map((item) => {
              const storage = storages.find(
                (value) => value.id === item.storageId
              );

              const usage = calculateUsage(
                item.total,
                item.used
              );

              return (
                <section
                  key={item.storageId}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-lg bg-red-50 p-3 text-[#C7091C]">
                      <Server size={20} />
                    </div>

                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900">
                        {storage?.name ||
                          `Storage ${item.storageId}`}
                      </h3>

                      <p className="text-xs text-slate-500">
                        {storage?.volume || "-"}
                      </p>
                    </div>

                    <StatusBadge
                      status={getStorageStatus(
                        usage,
                        storage?.warning,
                        storage?.critical
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                      {
                        label: "Total",
                        value: `${formatNumber(item.total)} GB`,
                      },
                      {
                        label: "Used",
                        value: `${formatNumber(item.used)} GB`,
                      },
                      {
                        label: "Available",
                        value: `${formatNumber(
                          calculateAvailable(
                            item.total,
                            item.used
                          )
                        )} GB`,
                      },
                      {
                        label: "Usage",
                        value: `${usage.toFixed(1)}%`,
                      },
                    ].map((field) => (
                      <div key={field.label}>
                        <p className="text-xs text-slate-500">
                          {field.label}
                        </p>

                        <p className="mt-1 text-sm font-semibold">
                          {field.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{
                        width: `${Math.min(usage, 100)}%`,
                      }}
                      className="h-full rounded-full bg-[#C7091C]"
                    />
                  </div>

                  {item.remarks && (
                    <div className="mt-4 rounded-lg bg-slate-50 p-3">
                      <p className="text-xs font-semibold text-slate-600">
                        Storage Remarks
                      </p>

                      <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                        {item.remarks}
                      </p>
                    </div>
                  )}
                </section>
              );
            })}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="mb-2 text-sm font-semibold">
                General Remarks
              </h3>

              <p className="whitespace-pre-wrap text-sm text-slate-600">
                {selectedDetail.remarks || "-"}
              </p>
            </div>
          </div>
        </Drawer>
      )}
    </>
  );
}