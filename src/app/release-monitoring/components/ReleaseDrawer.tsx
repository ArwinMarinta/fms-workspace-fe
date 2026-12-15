"use client";

import { useState, type FormEvent } from "react";

import {
  Plus,
  Rocket,
  CalendarDays,
  Clock3,
  UserRound,
  Layers,
  Save,
  AlertCircle,
} from "lucide-react";

import Drawer from "@/components/ui/Drawer";
import ReleaseTicketCard from "./ReleaseTicketCard";

import type { ReleaseTicket } from "@/types/release";

import { defaultMasterData } from "@/constants/masterData";
import useLocalStorage from "@/hooks/useLocalStorage";

interface ReleaseDrawerProps {
  open: boolean;
  ticket: ReleaseTicket | null;
  onClose: () => void;
  onSave: (tickets: ReleaseTicket[]) => void;
}

interface ReleaseInformation {
  releaseDate: string;
  releaseTime: string;
  releasedBy: string;
}

const inputClass = `
  mt-1.5 w-full rounded-lg border border-slate-200
  bg-white px-3.5 py-2.5 text-sm text-slate-800
  outline-none transition-all
  placeholder:text-slate-400
  hover:border-slate-300
  focus:border-[#C7091C]
  focus:ring-2 focus:ring-red-100
`;

// Empty Ticket Helper
const createEmptyTicket = (
  id: string
): ReleaseTicket => ({
  id,

  // Ticket Information
  ticketId: "",
  title: "",
  source: "",
  module: "",
  repository: "",
  releaseType: "",
  ticketLink: "",
  featureDescription: "",
  background: "",

  // Custodian Request
  priority: "",
  requestTo: "",
  requestVia: "",

  // Digitech Review
  reviewDate: "",
  reviewerDigitech: "",
  reviewStatusDigitech: "",
  feedbackDigitech: "",

  // Release Information
  releaseDate: "",
  releaseTime: "",
  developerPic: "",
  releasedBy: "",
  qaStatus: "",
  releaseStatus: "DONE",
  mrLink: "",
  version: "",
  impact: "",
  remarks: "",
  lastUpdated: "",
});

const requiredFields: (keyof ReleaseTicket)[] = [
  "ticketId",
  "title",
  "source",
  "module",
  "repository",
  "releaseType",
  "releaseStatus",
];

export default function ReleaseDrawer({
  open,
  ticket,
  onClose,
  onSave,
}: ReleaseDrawerProps) {
  const [masterData] = useLocalStorage(
    "fms-master-data",
    defaultMasterData
  );

  const isEdit = Boolean(ticket);

  // Shared Release Information
  const [releaseInfo, setReleaseInfo] =
    useState<ReleaseInformation>({
      releaseDate: ticket?.releaseDate || "",
      releaseTime: ticket?.releaseTime || "",
      releasedBy: ticket?.releasedBy || "",
    });

  // Multiple Ticket Items
  const [ticketItems, setTicketItems] =
    useState<ReleaseTicket[]>(() =>
      ticket
        ? [{ ...ticket }]
        : [createEmptyTicket("initial-ticket")]
    );

  const [formError, setFormError] = useState("");

  const [ticketErrors, setTicketErrors] =
    useState<Record<string, string[]>>({});

  // Add New Ticket
  const handleAddTicket = () => {
    setTicketItems((previous) => [
      ...previous,
      createEmptyTicket(crypto.randomUUID()),
    ]);
  };

  // Remove Ticket
  const handleRemoveTicket = (id: string) => {
    if (ticketItems.length === 1) return;

    setTicketItems((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setTicketErrors((previous) => {
      const updated = { ...previous };

      delete updated[id];

      return updated;
    });
  };

  // Update Ticket Field
  const handleChangeTicket = (
    id: string,
    field: keyof ReleaseTicket,
    value: string
  ) => {
    setTicketItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
            ...item,
            [field]: value,
          }
          : item
      )
    );

    setTicketErrors((previous) => ({
      ...previous,
      [id]: (previous[id] || []).filter(
        (item) => item !== field
      ),
    }));
  };

  // Update Shared Release Information
  const handleChangeRelease = (
    field: keyof ReleaseInformation,
    value: string
  ) => {
    setReleaseInfo((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // URL Validation
  const isValidUrl = (value: string) => {
    if (!value.trim()) return true;

    try {
      const url = new URL(value);

      return ["http:", "https:"].includes(
        url.protocol
      );
    } catch {
      return false;
    }
  };

  // Submit Multiple Tickets
  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setFormError("");
    setTicketErrors({});

    // Validate shared information
    if (
      !releaseInfo.releaseDate ||
      !releaseInfo.releasedBy
    ) {
      setFormError(
        "Mohon lengkapi tanggal release dan Released By."
      );

      return;
    }

    // Validate each ticket
    const errors: Record<string, string[]> = {};

    ticketItems.forEach((item) => {
      const invalidFields = requiredFields
        .filter(
          (field) => !String(item[field] || "").trim()
        )
        .map(String);

      if (!isValidUrl(item.ticketLink || "")) {
        invalidFields.push("ticketLink");
      }

      if (!isValidUrl(item.mrLink || "")) {
        invalidFields.push("mrLink");
      }

      if (invalidFields.length) {
        errors[item.id] = invalidFields;
      }
    });

    if (Object.keys(errors).length > 0) {
      setTicketErrors(errors);

      setFormError(
        "Terdapat informasi tiket yang belum lengkap atau URL yang tidak valid. Silakan periksa card yang ditandai merah."
      );

      return;
    }

    // Validate duplicate Ticket ID within this submission
    const ticketCodes = ticketItems.map((item) =>
      item.ticketId.trim().toUpperCase()
    );

    const uniqueCodes = new Set(ticketCodes);

    if (uniqueCodes.size !== ticketCodes.length) {
      setFormError(
        "Terdapat Ticket ID yang sama dalam aktivitas release ini."
      );

      return;
    }

    // Prepare payload
    const updatedAt = new Date().toISOString();

    const payload: ReleaseTicket[] = ticketItems.map(
      (item) => ({
        ...item,

        // Transaction ID
        id: isEdit
          ? item.id
          : crypto.randomUUID(),

        // Ticket Information
        ticketId: item.ticketId.trim().toUpperCase(),
        title: item.title.trim(),

        // Shared release information
        releaseDate: releaseInfo.releaseDate,
        releaseTime: releaseInfo.releaseTime,
        releasedBy: releaseInfo.releasedBy,

        lastUpdated: updatedAt,
      })
    );

    onSave(payload);
  };

  const releaseMembers = [
    ...new Set([
      ...(masterData["Team Members"] || []),
      ...(releaseInfo.releasedBy
        ? [releaseInfo.releasedBy]
        : []),
    ]),
  ];

  return (
    <Drawer
      open={open}
      title={
        isEdit
          ? "Edit Release Ticket"
          : "Create Release"
      }
      description={
        isEdit
          ? `Update release information ${ticket?.ticketId}`
          : "Catat satu atau beberapa tiket yang telah di-release."
      }
      width="max-w-4xl"
      onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Layers size={17} />

            <span>
              <strong className="text-slate-800">
                {ticketItems.length}
              </strong>{" "}
              Ticket{ticketItems.length > 1 ? "s" : ""}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="create-release-form"
              className="flex items-center gap-2 rounded-lg bg-[#C7091C] px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-[#900B12]"
            >
              <Save size={17} />

              {isEdit
                ? "Save Changes"
                : `Save Release (${ticketItems.length})`}
            </button>
          </div>
        </div>
      }
    >
      <form
        id="create-release-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6"
      >
        {/* Release Header */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="h-1 bg-gradient-to-r from-[#900B12] via-[#C7091C] to-red-500" />

          <div className="bg-gradient-to-br from-white to-slate-50 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-[#C7091C]">
                <Rocket
                  size={24}
                  strokeWidth={1.8}
                />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Release Information
                </h2>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {isEdit
                    ? "Informasi aktivitas release tiket."
                    : "Informasi ini berlaku untuk seluruh tiket dalam aktivitas release."}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-3">
              <label className="block min-w-0">
                <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <CalendarDays size={15} />
                  Release Date
                  <span className="text-red-600">*</span>
                </span>

                <input
                  type="date"
                  value={releaseInfo.releaseDate}
                  onChange={(event) =>
                    handleChangeRelease(
                      "releaseDate",
                      event.target.value
                    )
                  }
                  className={inputClass}
                />
              </label>

              <label className="block min-w-0">
                <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <Clock3 size={15} />
                  Time (WITA)
                </span>

                <input
                  type="time"
                  value={releaseInfo.releaseTime}
                  onChange={(event) =>
                    handleChangeRelease(
                      "releaseTime",
                      event.target.value
                    )
                  }
                  className={inputClass}
                />
              </label>

              <label className="block min-w-0">
                <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <UserRound size={15} />
                  Released By
                  <span className="text-red-600">*</span>
                </span>

                <select
                  value={releaseInfo.releasedBy}
                  onChange={(event) =>
                    handleChangeRelease(
                      "releasedBy",
                      event.target.value
                    )
                  }
                  className={inputClass}
                >
                  <option value="">
                    Select PIC
                  </option>

                  {releaseMembers.map((value) => (
                    <option
                      key={value}
                      value={value}
                    >
                      {value}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </section>

        {/* Validation Error */}
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <AlertCircle
              size={19}
              className="mt-0.5 shrink-0 text-red-600"
            />

            <p className="text-sm leading-relaxed text-red-700">
              {formError}
            </p>
          </div>
        )}

        {/* Ticket Section Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">
                {isEdit
                  ? "Ticket Information"
                  : "Release Tickets"}
              </h2>

              <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-[#C7091C]">
                {ticketItems.length}
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              {isEdit
                ? "Ubah informasi masing-masing tiket."
                : "Tambahkan tiket yang termasuk dalam aktivitas release."}
            </p>
          </div>

          {!isEdit && (
            <button
              type="button"
              onClick={handleAddTicket}
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-[#C7091C] transition-colors hover:bg-red-100"
            >
              <Plus size={17} />
              Add Ticket
            </button>
          )}
        </div>

        {/* Multiple Ticket Cards */}
        <div className="space-y-4">
          {ticketItems.map((item, index) => (
            <ReleaseTicketCard
              key={item.id}
              ticket={item}
              index={index}
              masterData={masterData}
              removable={
                !isEdit && ticketItems.length > 1
              }
              onChange={handleChangeTicket}
              onRemove={() =>
                handleRemoveTicket(item.id)
              }
              errorFields={
                ticketErrors[item.id] || []
              }
            />
          ))}
        </div>

        {/* Add More Ticket */}
        {!isEdit && (
          <button
            type="button"
            onClick={handleAddTicket}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 px-4 py-5 text-sm font-medium text-slate-500 transition-all hover:border-red-300 hover:bg-red-50/50 hover:text-[#C7091C]"
          >
            <Plus size={19} />
            Add Another Ticket
          </button>
        )}
      </form>
    </Drawer>
  );
}