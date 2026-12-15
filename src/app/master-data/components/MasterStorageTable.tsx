"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import MasterStorageDrawer from "./MasterStorageDrawer";
import useLocalStorage from "@/hooks/useLocalStorage";
import { masterStorages } from "@/constants/storageData";
import type { MasterStorage } from "@/types/masterData";

export default function MasterStorageTable() {
  const [storages, setStorages] = useLocalStorage(
    "fms-master-storages",
    masterStorages
  );

  const [open, setOpen] = useState(false);

  const [selected, setSelected] =
    useState<MasterStorage | null>(null);

  const [search, setSearch] = useState("");

  const handleSave = (data: MasterStorage) => {
    const duplicate = storages.some(
      (storage) =>
        storage.id !== data.id &&
        storage.name.toLowerCase() ===
        data.name.toLowerCase() &&
        storage.volume.toLowerCase() ===
        data.volume.toLowerCase()
    );

    if (duplicate) {
      alert("Server dan volume sudah tersedia.");
      return;
    }

    setStorages((previous) =>
      selected
        ? previous.map((item) =>
          item.id === data.id ? data : item
        )
        : [...previous, data]
    );

    setOpen(false);
  };

  const filtered = storages.filter((storage) =>
    `${storage.name} ${storage.volume}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            Master Storages
          </h2>

          <p className="text-sm text-gray-500">
            Manage monitored server and disk.
          </p>
        </div>

        <button
          onClick={() => {
            setSelected(null);
            setOpen(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-[#C7091C] px-4 py-2.5 text-sm font-medium text-white"
        >
          <Plus size={17} />
          Add Storage
        </button>
      </div>

      <input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search server..."
        className="mb-4 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm"
      />

      <DataTable
        rows={filtered}
        rowKey={(row) => row.id}
        columns={[
          {
            key: "no",
            label: "No",
            render: (_, index) => index + 1,
          },
          {
            key: "server",
            label: "Server",
            render: (row) => row.name,
          },
          {
            key: "volume",
            label: "Disk / Volume",
            render: (row) => row.volume,
          },
          {
            key: "warning",
            label: "Warning",
            render: (row) => `${row.warning}%`,
          },
          {
            key: "critical",
            label: "Critical",
            render: (row) => `${row.critical}%`,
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
        <MasterStorageDrawer
          open={open}
          selected={selected}
          onClose={() => setOpen(false)}
          onSave={handleSave}
        />
      )}
    </>
  );
}