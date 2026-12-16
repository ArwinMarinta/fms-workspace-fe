import type { Metadata } from "next";

import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

import {
  CalendarDays,
  HardDrive,
  ArrowRight,
} from "lucide-react";

import HeaderLayout from "@/components/layouts/HeaderLayout";

import InfrastructureSummary from "./components/InfrastructureSummary";
import StorageOverview from "./components/StorageOverview";
import StorageComparisonChart from "./components/StorageComparisonChart";
import StorageIndividualCharts from "./components/StorageIndividualCharts";

import { MONITORING_WEEK_LIMIT } from "./constants/infrastructure.constants";

import { weeklyStorageService } from "../weekly-storage/services/weekly-storage.service";

import { mapWeeklyStorage } from "..//weekly-storage/helpers/weekly-storage.helpers";

export const metadata: Metadata = {
  title: "Infrastructure Monitoring | FMS Workspace",
  description:
    "Monitor server storage capacity, usage, and weekly growth.",
};

async function InfrastructureContent() {
  await connection();

  // GET DATA FROM API
  const response =
    await weeklyStorageService.findHistory();

  const reports = response.map(
    mapWeeklyStorage,
  );

  // SORT HISTORICAL DATA
  const sortedReports = [...reports].sort(
    (a, b) =>
      a.year * 100 +
      a.week -
      (b.year * 100 + b.week),
  );

  // LATEST MONITORING
  const latest =
    sortedReports[sortedReports.length - 1];

  // LAST FOUR MONITORING PERIODS
  const recentReports = sortedReports.slice(
    -MONITORING_WEEK_LIMIT,
  );

  // EMPTY STATE
  if (!latest) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8">
        <HardDrive
          size={42}
          className="mb-4 text-slate-400"
        />

        <h3 className="font-semibold text-slate-900">
          No Storage Monitoring Data
        </h3>

        <p className="mt-2 text-center text-sm text-slate-500">
          Tambahkan laporan weekly storage terlebih dahulu.
        </p>

        <Link
          href="/infrastructure/weekly-storage"
          className="mt-5 flex items-center gap-2 rounded-lg bg-[#C7091C] px-4 py-2.5 text-sm font-medium text-white"
        >
          Weekly Monitoring
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* STATISTICS */}
      <InfrastructureSummary
        report={latest}
      />

      {/* LATEST STORAGE OVERVIEW */}
      <StorageOverview
        report={latest}
      />

      {/* ALL SERVER COMPARISON */}
      <StorageComparisonChart
        reports={recentReports}
      />

      {/* INDIVIDUAL SERVER CHARTS */}
      <StorageIndividualCharts
        reports={recentReports}
      />
    </div>
  );
}

function InfrastructureSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map(
          (_, index) => (
            <div
              key={index}
              className="h-32 rounded-xl border border-slate-200 bg-slate-100"
            />
          ),
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map(
          (_, index) => (
            <div
              key={index}
              className="h-64 rounded-xl border border-slate-200 bg-slate-100"
            />
          ),
        )}
      </div>

      <div className="h-[420px] rounded-xl border border-slate-200 bg-slate-100" />
    </div>
  );
}

export default function InfrastructurePage() {
  return (
    <>
      <HeaderLayout
        title="Infrastructure Monitoring"
        description="Monitor server storage capacity, usage, and weekly growth."
        actions={
          <Link
            href="/infrastructure/weekly-storage"
            className="flex items-center gap-2 rounded-lg bg-[#C7091C] px-4 py-2.5 text-sm font-medium text-white shadow-md transition hover:bg-[#900B12] hover:shadow-lg"
          >
            <CalendarDays size={17} />

            Weekly Monitoring
          </Link>
        }
      />

      <Suspense
        fallback={<InfrastructureSkeleton />}
      >
        <InfrastructureContent />
      </Suspense>

      {/* <Link
        href="/infrastructure/storage-expansion"
        className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#C7091C] hover:underline"
      >
        View Storage Expansion History

        <ArrowRight size={16} />
      </Link> */}
    </>
  );
}