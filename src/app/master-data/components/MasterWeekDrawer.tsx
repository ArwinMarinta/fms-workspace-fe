"use client";

import { useState, type FormEvent } from "react";
import Drawer from "@/components/ui/Drawer";
import type { MasterWeek } from "@/types/masterData";

import {
  getWeekRange,
  getTotalWeeks,
  formatWeek,
} from "@/helpers/week";

interface Props {
  open: boolean;
  selected: MasterWeek | null;
  onClose: () => void;
  onSave: (data: MasterWeek) => void;
}

const inputClass =
  "mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#C7091C]";

export default function MasterWeekDrawer({
  open,
  selected,
  onClose,
  onSave,
}: Props) {
  const [year, setYear] = useState(
    selected?.year || 2026
  );

  const [week, setWeek] = useState(
    selected?.week || 51
  );

  const maxWeeks = getTotalWeeks(year);

  const { startDate, endDate } = getWeekRange(
    year,
    week
  );

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (week < 1 || week > maxWeeks) {
      alert("Nomor week tidak valid.");
      return;
    }

    const data = new FormData(event.currentTarget);

    onSave({
      id: selected?.id || crypto.randomUUID(),
      name: formatWeek(week),
      year,
      week,
      startDate,
      endDate,
      isActive: data.get("status") === "true",
    });
  };

  return (
    <Drawer
      open={open}
      title={selected ? "Edit Week" : "Create Week"}
      description="Weekly period based on Monday to Sunday."
      onClose={onClose}
      footer={
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg border px-4 py-2 text-sm"
          >
            Cancel
          </button>

          <button
            form="week-form"
            type="submit"
            className="rounded-lg bg-[#C7091C] px-4 py-2 text-sm text-white"
          >
            Save Week
          </button>
        </div>
      }
    >
      <form
        id="week-form"
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div className="grid grid-cols-2 gap-4">
          <label className="text-sm font-medium">
            Year *

            <select
              value={year}
              onChange={(event) => {
                const newYear = Number(event.target.value);

                setYear(newYear);

                setWeek((previous) =>
                  Math.min(
                    previous,
                    getTotalWeeks(newYear)
                  )
                );
              }}
              className={inputClass}
            >
              {[2025, 2026, 2027, 2028, 2029, 2030].map(
                (value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                )
              )}
            </select>
          </label>

          <label className="text-sm font-medium">
            Week *

            <select
              value={week}
              onChange={(event) =>
                setWeek(Number(event.target.value))
              }
              className={inputClass}
            >
              {Array.from(
                { length: maxWeeks },
                (_, index) => index + 1
              ).map((value) => (
                <option key={value} value={value}>
                  {formatWeek(value)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-sm font-medium">
          Start Date

          <input
            type="date"
            value={startDate}
            readOnly
            className={`${inputClass} bg-gray-50`}
          />
        </label>

        <label className="block text-sm font-medium">
          End Date

          <input
            type="date"
            value={endDate}
            readOnly
            className={`${inputClass} bg-gray-50`}
          />
        </label>

        <label className="block text-sm font-medium">
          Status

          <select
            name="status"
            defaultValue={String(selected?.isActive ?? true)}
            className={inputClass}
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </label>
      </form>
    </Drawer>
  );
}