import type { Metadata } from "next";

import { Suspense } from "react";
import { connection } from "next/server";

import HeaderLayout from "@/components/layouts/HeaderLayout";

import WeeklyStorageActions from "./components/WeeklyStorageActions";
import WeeklyStorageList from "./components/WeeklyStorageList";

import { weeklyStorageService } from "./services/weekly-storage.service";

import { mapWeeklyStorage } from "./helpers/weekly-storage.helpers";

import {
  generateMasterWeeks,
} from "./constants/weekly-storage.constants";

export const metadata: Metadata = {
  title: "Weekly Storage | FMS Workspace",
  description: "Weekly server storage monitoring.",
};

async function WeeklyStorageContent() {
  await connection();

  const response =
    await weeklyStorageService.findHistory();

  const reports = response.map(mapWeeklyStorage);

  // Current year
  const currentYear = Number(
    new Intl.DateTimeFormat("en", {
      year: "numeric",
      timeZone: "Asia/Makassar",
    }).format(new Date()),
  );

  // Generate available weekly periods
  const years = [
    ...new Set([
      currentYear - 1,
      currentYear,
      currentYear + 1,
      ...reports.map((report) => report.year),
    ]),
  ].sort((a, b) => a - b);

  const masterWeeks = years.flatMap(
    generateMasterWeeks,
  );

  return (
    <>
      <div className="mb-5 flex items-center justify-end">
        <WeeklyStorageActions
          reports={reports}
          weeks={masterWeeks}
        />
      </div>

      <WeeklyStorageList
        reports={reports}
        weeks={masterWeeks}
      />
    </>
  );
}

function WeeklyStorageSkeleton() {
  return (
    <div className="space-y-5">
      {Array.from({ length: 2 }).map((_, index) => (
        <div
          key={index}
          className="h-72 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
        />
      ))}
    </div>
  );
}

export default function WeeklyStoragePage() {
  return (
    <>
      <HeaderLayout
        title="Weekly Storage"
        description="Monitor weekly server storage capacity, usage, and growth."
      />

      <Suspense fallback={<WeeklyStorageSkeleton />}>
        <WeeklyStorageContent />
      </Suspense>
    </>
  );
}