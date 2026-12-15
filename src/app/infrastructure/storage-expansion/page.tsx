"use client";

import HeaderLayout from "@/components/layouts/HeaderLayout";
import DataTable from "@/components/ui/DataTable";
import useLocalStorage from "@/hooks/useLocalStorage";
import {
  dummyWeeklyStorages,
  masterStorages,
} from "@/constants/storageData";
import { formatNumber } from "@/helpers/storage";

export default function StorageExpansionPage() {
  const [reports] = useLocalStorage(
    "fms-weekly-storage",
    dummyWeeklyStorages
  );

  const sorted = [...reports].sort(
    (a, b) => a.year * 100 + a.week - (b.year * 100 + b.week)
  );

  const expansions = sorted.flatMap((report, index) =>
    report.items.flatMap((item) => {
      const previous = sorted
        .slice(0, index)
        .reverse()
        .flatMap((value) => value.items)
        .find((value) => value.storageId === item.storageId);

      if (!previous || previous.total === item.total) return [];

      const storage = masterStorages.find(
        (value) => value.id === item.storageId
      );

      return [
        {
          id: `${report.id}-${item.storageId}`,
          week: `W${report.week} - ${report.year}`,
          server: storage?.name || "-",
          volume: storage?.volume || "-",
          previous: previous.total,
          current: item.total,
          growth: item.total - previous.total,
        },
      ];
    })
  );

  return (
    <>
      <HeaderLayout
        title="Storage Expansion History"
        description="Riwayat penambahan dan pengurangan kapasitas disk."
      />

      <DataTable
        rows={expansions}
        rowKey={(row) => row.id}
        columns={[
          {
            key: "week",
            label: "Week",
            render: (row) => row.week,
          },
          {
            key: "server",
            label: "Server",
            render: (row) => row.server,
          },
          {
            key: "volume",
            label: "Volume",
            render: (row) => row.volume,
          },
          {
            key: "previous",
            label: "Previous Capacity",
            render: (row) => `${formatNumber(row.previous)} GB`,
          },
          {
            key: "current",
            label: "New Capacity",
            render: (row) => `${formatNumber(row.current)} GB`,
          },
          {
            key: "growth",
            label: "Capacity Change",
            render: (row) => (
              <span
                className={
                  row.growth > 0
                    ? "font-semibold text-green-600"
                    : "font-semibold text-red-600"
                }
              >
                {row.growth > 0 ? "+" : ""}
                {formatNumber(row.growth)} GB
              </span>
            ),
          },
        ]}
      />
    </>
  );
}