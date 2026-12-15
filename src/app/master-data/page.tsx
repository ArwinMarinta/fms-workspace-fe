"use client";

import { useState, type FormEvent } from "react";
import {
  Database,
  Pencil,
  Plus,
  CalendarDays,
  HardDrive,
} from "lucide-react";

import HeaderLayout from "@/components/layouts/HeaderLayout";
import Drawer from "@/components/ui/Drawer";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";

import MasterStorageTable from "./components/MasterStorageTable";
import MasterWeekTable from "./components/MasterWeekTable";

import useLocalStorage from "@/hooks/useLocalStorage";
import { defaultMasterData } from "@/constants/masterData";

export default function MasterDataPage() {
  const [masterData, setMasterData] = useLocalStorage(
    "fms-master-data",
    defaultMasterData
  );

  const [category, setCategory] = useState("Sources");
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [selected, setSelected] = useState<string | null>(
    null
  );

  const [name, setName] = useState("");

  const categories = [
    ...Object.keys(masterData),
    "Weeks",
    "Storages",
  ];

  const rows = (masterData[category] || [])
    .filter((item) =>
      item.toLowerCase().includes(search.toLowerCase())
    )
    .map((item) => ({
      name: item,
    }));

  const handleChangeCategory = (value: string) => {
    setCategory(value);
    setSearch("");
    setSelected(null);
    setDrawerOpen(false);
  };

  const handleAdd = () => {
    setSelected(null);
    setName("");
    setDrawerOpen(true);
  };

  const handleEdit = (value: string) => {
    setSelected(value);
    setName(value);
    setDrawerOpen(true);
  };

  const handleSave = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const newName = name.trim();

    if (!newName) return;

    const duplicate = (masterData[category] || []).some(
      (item) =>
        item !== selected &&
        item.toLowerCase() === newName.toLowerCase()
    );

    if (duplicate) {
      alert("Master data sudah tersedia.");
      return;
    }

    setMasterData((previous) => ({
      ...previous,
      [category]: selected
        ? previous[category].map((item) =>
          item === selected ? newName : item
        )
        : [...(previous[category] || []), newName],
    }));

    setDrawerOpen(false);
    setSelected(null);
    setName("");
  };

  const getCategoryIcon = (value: string) => {
    switch (value) {
      case "Weeks":
        return CalendarDays;

      case "Storages":
        return HardDrive;

      default:
        return Database;
    }
  };

  return (
    <>
      <HeaderLayout
        title="Master Data"
        description="Manage reference data for your workspace."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
        {/* Master Data Navigation */}
        <div className="h-fit rounded-xl border border-gray-200 bg-white p-3">
          {categories.map((item) => {
            const Icon = getCategoryIcon(item);
            const isActive = category === item;

            return (
              <button
                key={item}
                onClick={() => handleChangeCategory(item)}
                className={`
                  mb-1 flex w-full items-center gap-3
                  rounded-lg px-3 py-3 text-left text-sm
                  transition-colors
                  ${isActive
                    ? "bg-red-50 font-semibold text-[#C7091C]"
                    : "text-gray-600 hover:bg-gray-50"
                  }
                `}
              >
                <Icon size={17} className="shrink-0" />

                <span className="flex-1">
                  {item}
                </span>

                {masterData[item] && (
                  <span
                    className={`
                      rounded-md px-2 py-0.5 text-xs
                      ${isActive
                        ? "bg-red-100 text-[#C7091C]"
                        : "bg-gray-100 text-gray-500"
                      }
                    `}
                  >
                    {masterData[item].length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Master Data Content */}
        <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-5">
          {category === "Storages" ? (
            <MasterStorageTable />
          ) : category === "Weeks" ? (
            <MasterWeekTable />
          ) : (
            <>
              {/* Header */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {category}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Manage {category.toLowerCase()} reference data.
                  </p>
                </div>

                <button
                  onClick={handleAdd}
                  className="
                    flex items-center gap-2 rounded-lg
                    bg-[#C7091C] px-4 py-2.5
                    text-sm font-medium text-white
                    hover:bg-[#900B12]
                  "
                >
                  <Plus size={17} />
                  Add Data
                </button>
              </div>

              {/* Search */}
              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder={`Search ${category.toLowerCase()}...`}
                className="
                  mb-4 w-full rounded-lg
                  border border-gray-200 px-3 py-2.5
                  text-sm outline-none
                  focus:border-[#C7091C]
                "
              />

              {/* Master Data Table */}
              <DataTable
                rows={rows}
                rowKey={(row) => row.name}
                columns={[
                  {
                    key: "number",
                    label: "No",
                    render: (_, index) => index + 1,
                  },
                  {
                    key: "name",
                    label: "Name",
                    render: (row) => (
                      <span className="font-medium text-gray-800">
                        {row.name}
                      </span>
                    ),
                  },
                  {
                    key: "status",
                    label: "Status",
                    render: () => (
                      <StatusBadge status="ACTIVE" />
                    ),
                  },
                  {
                    key: "action",
                    label: "Action",
                    render: (row) => (
                      <button
                        onClick={() => handleEdit(row.name)}
                        title="Edit Data"
                        aria-label="Edit Data"
                        className="
                          rounded-lg p-2 text-gray-500
                          transition-colors
                          hover:bg-red-50
                          hover:text-[#C7091C]
                        "
                      >
                        <Pencil size={16} />
                      </button>
                    ),
                  },
                ]}
              />
            </>
          )}
        </div>
      </div>

      {/* General Master Data Drawer */}
      {drawerOpen &&
        category !== "Weeks" &&
        category !== "Storages" && (
          <Drawer
            open={drawerOpen}
            title={`${selected ? "Edit" : "Create"} ${category}`}
            description={`Manage ${category.toLowerCase()} data.`}
            onClose={() => setDrawerOpen(false)}
            footer={
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="
                    rounded-lg border border-gray-200
                    px-4 py-2 text-sm
                    hover:bg-gray-50
                  "
                >
                  Cancel
                </button>

                <button
                  form="master-form"
                  type="submit"
                  className="
                    rounded-lg bg-[#C7091C]
                    px-5 py-2 text-sm
                    font-medium text-white
                    hover:bg-[#900B12]
                  "
                >
                  Save Data
                </button>
              </div>
            }
          >
            <form
              id="master-form"
              onSubmit={handleSave}
              className="space-y-5"
            >
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Name *
                </label>

                <input
                  value={name}
                  required
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  placeholder="Enter name"
                  className="
                    mt-2 w-full rounded-lg
                    border border-gray-200 px-3 py-2.5
                    text-sm outline-none
                    focus:border-[#C7091C]
                  "
                />
              </div>
            </form>
          </Drawer>
        )}
    </>
  );
}