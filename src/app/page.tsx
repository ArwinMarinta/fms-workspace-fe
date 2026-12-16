import { Suspense } from "react";

import { connection } from "next/server";

import type { Metadata } from "next";

import DashboardContent from "@/components/dashboard/DashboardContent";

import { dashboardService } from "@/components/dashboard/services/dashboard.service";

// ==========================================
// METADATA
// ==========================================

export const metadata: Metadata = {
  title: "Dashboard | FMS Workspace",

  description:
    "Monitoring release tickets, infrastructure, and FMS operations.",
};

// ==========================================
// SSR DASHBOARD DATA
// ==========================================

async function DashboardData() {
  await connection();

  const {
    tickets,
    reports,
    storages,
    quickAccesses,
  } = await dashboardService.getData();

  return (
    <DashboardContent
      tickets={tickets}
      reports={reports}
      storages={storages}
      quickAccesses={quickAccesses}
    />
  );
}

// ==========================================
// DASHBOARD SKELETON
// ==========================================

function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="animate-pulse space-y-6"
    >
      {/* Header */}
      <div className="space-y-3">
        <div className="h-7 w-40 rounded-lg bg-slate-200" />

        <div className="h-4 w-72 max-w-full rounded bg-slate-200" />
      </div>

      {/* Workspace Overview */}
      <div className="h-40 rounded-xl border border-slate-200 bg-slate-100" />

      {/* Release Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({
          length: 4,
        }).map((_, index) => (
          <div
            key={index}
            className="h-36 rounded-xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>

      {/* Release Charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="h-80 rounded-xl border border-slate-200 bg-slate-100 xl:col-span-2" />

        <div className="h-80 rounded-xl border border-slate-200 bg-slate-100" />
      </div>

      {/* Storage Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({
          length: 4,
        }).map((_, index) => (
          <div
            key={index}
            className="h-36 rounded-xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>

      {/* Storage Overview */}
      <div className="h-80 rounded-xl border border-slate-200 bg-slate-100" />

      {/* Recent Release & Quick Access */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="h-64 rounded-xl border border-slate-200 bg-slate-100 xl:col-span-2" />

        <div className="h-64 rounded-xl border border-slate-200 bg-slate-100" />
      </div>
    </div>
  );
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<DashboardSkeleton />}
    >
      <DashboardData />
    </Suspense>
  );
}