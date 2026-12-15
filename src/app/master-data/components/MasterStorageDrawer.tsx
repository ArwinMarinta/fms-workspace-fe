"use client";

import type { FormEvent } from "react";
import Drawer from "@/components/ui/Drawer";
import type { MasterStorage } from "@/types/masterData";

interface Props {
  open: boolean;
  selected: MasterStorage | null;
  onClose: () => void;
  onSave: (data: MasterStorage) => void;
}

const inputClass =
  "mt-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#C7091C]";

export default function MasterStorageDrawer({
  open,
  selected,
  onClose,
  onSave,
}: Props) {
  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const data = new FormData(event.currentTarget);

    const warning = Number(data.get("warning"));
    const critical = Number(data.get("critical"));

    if (warning >= critical) {
      alert("Warning harus lebih kecil dari Critical.");
      return;
    }

    onSave({
      id: selected?.id || crypto.randomUUID(),
      name: String(data.get("name")).trim(),
      volume: String(data.get("volume")).trim(),
      warning,
      critical,
      description: String(data.get("description")),
      isActive: data.get("status") === "true",
    });
  };

  return (
    <Drawer
      open={open}
      title={selected ? "Edit Storage" : "Create Storage"}
      description="Manage server and disk information."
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
            form="storage-form"
            type="submit"
            className="rounded-lg bg-[#C7091C] px-4 py-2 text-sm text-white"
          >
            Save Storage
          </button>
        </div>
      }
    >
      <form
        key={selected?.id || "create"}
        id="storage-form"
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <label className="block text-sm font-medium">
          Server Name *

          <input
            name="name"
            required
            defaultValue={selected?.name}
            placeholder="App FAMOUS"
            className={inputClass}
          />
        </label>

        <label className="block text-sm font-medium">
          Disk / Volume *

          <input
            name="volume"
            required
            defaultValue={selected?.volume}
            placeholder="/home"
            className={inputClass}
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="block text-sm font-medium">
            Warning Threshold (%)

            <input
              name="warning"
              type="number"
              required
              min={1}
              max={100}
              defaultValue={selected?.warning || 80}
              className={inputClass}
            />
          </label>

          <label className="block text-sm font-medium">
            Critical Threshold (%)

            <input
              name="critical"
              type="number"
              required
              min={1}
              max={100}
              defaultValue={selected?.critical || 90}
              className={inputClass}
            />
          </label>
        </div>

        <label className="block text-sm font-medium">
          Description

          <textarea
            name="description"
            defaultValue={selected?.description}
            rows={4}
            className={inputClass}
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