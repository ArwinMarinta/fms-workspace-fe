"use client";

import Link from "next/link";

import {
  Ticket,
  CircleCheck,
  Clock3,
  Server,
  HardDrive,
  Database,
  ShieldAlert,
  CalendarDays,
  ArrowUpRight,
  Plus,
  Layers3,
} from "lucide-react";

import HeaderLayout from "@/components/layouts/HeaderLayout";

import DashboardStatCard from "@/components/dashboard/DashboardStatCard";
import ReleaseActivityChart from "@/components/dashboard/ReleaseActivityChart";
import ReleaseStatusChart from "@/components/dashboard/ReleaseStatusChart";
import StorageOverview from "@/components/dashboard/StorageOverview";
import StorageTrendChart from "@/components/dashboard/StorageTrendChart";
import RecentReleaseTickets from "@/components/dashboard/RecentReleaseTickets";
import QuickAccess from "@/components/dashboard/QuickAccess";

import useLocalStorage from "@/hooks/useLocalStorage";

import { dummyReleaseTickets } from "@/constants/releaseData";

import {
  masterStorages,
  dummyWeeklyStorages,
} from "@/constants/storageData";

import {
  getReleaseStatistics,
  sortStorageReports,
} from "@/helpers/dashboard";

import {
  calculateUsage,
  calculateAvailable,
  getStorageStatus,
  formatNumber,
} from "@/helpers/storage";

export default function DashboardPage() {
  const [tickets] = useLocalStorage(
    "fms-release-tickets",
    dummyReleaseTickets
  );

  const [reports] = useLocalStorage(
    "fms-weekly-storage",
    dummyWeeklyStorages
  );

  const [storages] = useLocalStorage(
    "fms-master-storages",
    masterStorages
  );

  const releaseStatistics = getReleaseStatistics(tickets);

  const sortedReports = sortStorageReports(reports);

  const latestReport =
    sortedReports[sortedReports.length - 1];

  const previousReport =
    sortedReports[sortedReports.length - 2];

  const latestItems = latestReport?.items || [];

  const totalCapacity = latestItems.reduce(
    (total, item) => total + item.total,
    0
  );

  const totalUsed = latestItems.reduce(
    (total, item) => total + item.used,
    0
  );

  const totalAvailable = calculateAvailable(
    totalCapacity,
    totalUsed
  );

  const overallUsage = totalCapacity
    ? calculateUsage(totalCapacity, totalUsed)
    : 0;

  const storageAlerts = latestItems.filter((item) => {
    const storage = storages.find(
      (server) => server.id === item.storageId
    );

    const status = getStorageStatus(
      calculateUsage(item.total, item.used),
      storage?.warning,
      storage?.critical
    );

    return ["WARNING", "CRITICAL"].includes(
      status.toUpperCase()
    );
  }).length;

  const activeStorages = storages.filter(
    (storage) => storage.isActive
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <HeaderLayout
        title="Dashboard"
        description="Personal workspace untuk monitoring aktivitas dan pekerjaan Project BIB."
        actions={
          <Link
            href="/release-monitoring"
            className="inline-flex items-center gap-2 rounded-lg bg-[#C7091C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#A90818]"
          >
            <Plus size={17} />
            Release Monitoring
          </Link>
        }
      />

      {/* Workspace Overview */}
      <section className="relative overflow-hidden rounded-xl border border-gray-200 bg-white p-6">
        <div className="absolute inset-y-0 left-0 w-1 bg-[#C7091C]" />

        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#C7091C]">
              <Layers3 size={28} strokeWidth={1.7} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-gray-900">
                  FMS Workspace
                </h1>
              </div>

              <p className="mt-1 text-sm font-medium text-gray-600">
                Fleet Management System — Project BIB
              </p>

              <p className="mt-2 max-w-xl text-xs leading-relaxed text-gray-500">
                Akses dan monitor seluruh aktivitas release,
                kapasitas infrastruktur server, dokumentasi
                teknis serta kebutuhan administrasi project
                dalam satu workspace.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 px-4 py-3">
            <CalendarDays
              size={20}
              className="text-[#C7091C]"
            />

            <div>
              <p className="text-xs text-gray-500">
                Latest Monitoring Period
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-800">
                {latestReport
                  ? `Week ${latestReport.week}, ${latestReport.year}`
                  : "Belum tersedia"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Release Summary */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Release Overview
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Ringkasan aktivitas dan status release tiket.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardStatCard
            title="Total Release Tickets"
            value={releaseStatistics.total}
            description="Seluruh tiket yang tercatat dalam release monitoring."
            icon={Ticket}
            color="red"
          />

          <DashboardStatCard
            title="Released Tickets"
            value={releaseStatistics.done}
            description={`${releaseStatistics.successRate.toFixed(
              1
            )}% tiket berstatus DONE.`}
            icon={CircleCheck}
            color="green"
          />

          <DashboardStatCard
            title="In Progress"
            value={releaseStatistics.inProgress}
            description="Tiket dengan proses release yang belum selesai."
            icon={Clock3}
            color="amber"
          />

          <DashboardStatCard
            title="Scheduled Release"
            value={releaseStatistics.scheduled}
            description="Tiket yang telah dijadwalkan untuk release."
            icon={CalendarDays}
            color="blue"
          />
        </div>
      </section>

      {/* Release Charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <ReleaseActivityChart tickets={tickets} />
        </div>

        <div className="min-w-0">
          <ReleaseStatusChart tickets={tickets} />
        </div>
      </div>

      {/* Infrastructure Summary */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Storage Summary
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Ringkasan kapasitas server berdasarkan
              laporan weekly storage terbaru.
            </p>
          </div>

          <Link
            href="/infrastructure/weekly-storage"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 transition-colors hover:border-red-200 hover:text-[#C7091C]"
          >
            Weekly Monitoring
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardStatCard
            title="Monitored Servers"
            value={latestItems.length}
            description={`${activeStorages.length} storage volume aktif pada master data.`}
            icon={Server}
            color="blue"
          />

          <DashboardStatCard
            title="Total Capacity"
            value={`${formatNumber(totalCapacity / 1024)} TB`}
            description={`${formatNumber(
              totalAvailable
            )} GB kapasitas tersedia.`}
            icon={HardDrive}
            color="gray"
          />

          <DashboardStatCard
            title="Overall Storage Usage"
            value={`${overallUsage.toFixed(1)}%`}
            description={`${formatNumber(
              totalUsed
            )} GB dari total kapasitas.`}
            icon={Database}
            color="red"
          />

          <DashboardStatCard
            title="Storage Alerts"
            value={storageAlerts}
            description={
              !latestReport
                ? "Belum ada laporan monitoring."
                : storageAlerts
                  ? "Storage yang mencapai batas warning atau critical."
                  : "Seluruh storage terlapor berada dalam batas aman."
            }
            icon={ShieldAlert}
            color={storageAlerts ? "amber" : "green"}
          />
        </div>
      </section>

      {/* Server Storage Details */}
      <StorageOverview
        latest={latestReport}
        previous={previousReport}
        storages={storages}
      />

      {/* Storage Growth Chart */}
      <StorageTrendChart
        reports={reports}
        storages={storages}
      />

      {/* Recent Release and Quick Access */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentReleaseTickets tickets={tickets} />
        </div>

        <div className="min-w-0">
          <QuickAccess />
        </div>
      </div>
    </div>
  );
}