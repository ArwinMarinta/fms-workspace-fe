"use client";

import { useState } from "react";
import { Pencil, Plus, CalendarDays } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import MasterWeekDrawer from "./MasterWeekDrawer";
import useLocalStorage from "@/hooks/useLocalStorage";

import {
  dummyMasterWeeks,
  generateMasterWeeks,
} from "@/constants/weekData";

import { formatWeekDate } from "@/helpers/week";
import type { MasterWeek } from "@/types/masterData";

export default function MasterWeekTable() {
  const [weeks, setWeeks] = useLocalStorage(
    "fms-master-weeks",
    dummyMasterWeeks
  );

  const [open, setOpen] = useState(false);

  const [selected, setSelected] =
    useState<MasterWeek | null>(null);

  const [year, setYear] = useState(2026);

  const handleGenerate = () => {
    const generated = generateMasterWeeks(year);

    setWeeks((previous) => [
      ...previous,
      ...generated.filter(
        (item) =>
          !previous.some(
            (existing) =>
              existing.year === item.year &&
              existing.week === item.week
          )
      ),
    ]);
  };

  const handleSave = (data: MasterWeek) => {
    if (
      weeks.some(
        (item) =>
          item.id !== data.id &&
          item.year === data.year &&
          item.week === data.week
      )
    ) {
      alert("Week sudah tersedia.");
      return;
    }

    setWeeks((previous) =>
      selected
        ? previous.map((item) =>
          item.id === data.id ? data : item
        )
        : [...previous, data]
    );

    setOpen(false);
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            Master Weeks
          </h2>

          <p className="text-sm text-gray-500">
            Manage weekly reporting periods.
          </p>
        </div>

        <button
          onClick={() => {
            setSelected(null);
            setOpen(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-[#C7091C] px-4 py-2.5 text-sm text-white"
        >
          <Plus size={17} />
          Add Week
        </button>
      </div>

      <div className="mb-5 flex flex-wrap gap-3">
        <select
          value={year}
          onChange={(event) =>
            setYear(Number(event.target.value))
          }
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm"
        >
          {[2025, 2026, 2027, 2028, 2029, 2030].map(
            (value) => (
              <option key={value} value={value}>
                {value}
              </option>
            )
          )}
        </select>

        <button
          onClick={handleGenerate}
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-[#C7091C]"
        >
          <CalendarDays size={17} />
          Generate Weekly Period
        </button>
      </div>

      <DataTable
        rows={weeks
          .filter((item) => item.year === year)
          .sort((a, b) => a.week - b.week)}
        rowKey={(row) => row.id}
        columns={[
          {
            key: "no",
            label: "No",
            render: (_, index) => index + 1,
          },
          {
            key: "year",
            label: "Year",
            render: (row) => row.year,
          },
          {
            key: "week",
            label: "Week",
            render: (row) => row.name,
          },
          {
            key: "startDate",
            label: "Start Date",
            render: (row) =>
              formatWeekDate(row.startDate),
          },
          {
            key: "endDate",
            label: "End Date",
            render: (row) =>
              formatWeekDate(row.endDate),
          },
          {
            key: "status",
            label: "Status",
            render: (row) => (
              <StatusBadge
                status={row.isActive ? "ACTIVE" : "INACTIVE"}
              />
            ),
          },
          {
            key: "action",
            label: "Action",
            render: (row) => (
              <button
                onClick={() => {
                  setSelected(row);
                  setOpen(true);
                }}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <Pencil size={16} />
              </button>
            ),
          },
        ]}
      />

      {open && (
        <MasterWeekDrawer
          open={open}
          selected={selected}
          onClose={() => setOpen(false)}
          onSave={handleSave}
        />
      )}
    </>
  );
}