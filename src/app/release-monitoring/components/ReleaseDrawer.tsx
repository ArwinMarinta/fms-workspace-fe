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
  LoaderCircle,
} from "lucide-react";

import Drawer from "@/components/ui/Drawer";
import ReleaseTicketCard from "./ReleaseTicketCard";

import { releaseMasterOptions } from "../constants/release.constants";

import {
  mapReleasePayload,
  getMasterLabel,
  getLatestReviewFields,
  splitLines,
  isValidUrl,
} from "../helpers/release.helpers";

import type {
  ReleaseTicket,
  ReleaseTextField,
  ReleaseRepositoryDraft,
  ReleaseReviewDraft,
} from "../types/release.types";

interface ReleaseDrawerProps {
  open: boolean;
  ticket: ReleaseTicket | null;
  isLoading?: boolean;
  onClose: () => void;
  onSave: (
    tickets: ReleaseTicket[],
  ) => Promise<void> | void;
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

// ==========================================
// EMPTY TICKET
// ==========================================

const createEmptyTicket = (
  id: string,
): ReleaseTicket => ({
  id,

  // Ticket Information
  ticketId: "",
  title: "",
  source: "",
  sprint: "",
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
  digitechReviews: [],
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

  // Repositories
  repositories: [],

  lastUpdated: "",
});

// ==========================================
// REQUIRED FIELDS
// ==========================================

const requiredFields: ReleaseTextField[] = [
  "ticketId",
  "title",
  "source",
  "sprint",
  "module",
  "repository",
  "releaseType",
  "qaStatus",
  "releaseStatus",
  "developerPic",
];

export default function ReleaseDrawer({
  open,
  ticket,
  isLoading = false,
  onClose,
  onSave,
}: ReleaseDrawerProps) {
  const masterData = releaseMasterOptions;

  const isEdit = Boolean(ticket);

  const [submitting, setSubmitting] =
    useState(false);

  const busy = isLoading || submitting;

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
        ? [
          {
            ...ticket,
            digitechReviews:
              ticket.digitechReviews ?? [],
          },
        ]
        : [
          createEmptyTicket("initial-ticket"),
        ],
    );

  const [formError, setFormError] =
    useState("");

  const [ticketErrors, setTicketErrors] =
    useState<Record<string, string[]>>({});

  // ========================================
  // ADD TICKET
  // ========================================

  const handleAddTicket = () => {
    setTicketItems((previous) => [
      ...previous,
      createEmptyTicket(crypto.randomUUID()),
    ]);
  };

  // ========================================
  // REMOVE TICKET
  // ========================================

  const handleRemoveTicket = (
    id: string,
  ) => {
    if (ticketItems.length === 1) return;

    setTicketItems((previous) =>
      previous.filter(
        (item) => item.id !== id,
      ),
    );

    setTicketErrors((previous) => {
      const updated = { ...previous };

      delete updated[id];

      return updated;
    });
  };

  // ========================================
  // UPDATE TICKET FIELD
  // ========================================

  const handleChangeTicket = (
    id: string,
    field: ReleaseTextField,
    value: string,
  ) => {
    setTicketItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
            ...item,
            [field]: value,
          }
          : item,
      ),
    );

    setTicketErrors((previous) => ({
      ...previous,

      [id]: (previous[id] || []).filter(
        (item) => item !== field,
      ),
    }));
  };

  // ========================================
  // UPDATE REPOSITORIES
  // ========================================

  const handleRepositoriesChange = (
    id: string,
    repositories: ReleaseRepositoryDraft[],
  ) => {
    setTicketItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
            ...item,

            repositories,

            repository: repositories
              .map((repository) =>
                getMasterLabel(
                  "Repositories",
                  repository.repositoryId,
                ),
              )
              .join(", "),

            version: repositories
              .flatMap((repository) =>
                splitLines(repository.tags),
              )
              .join(", "),

            mrLink: repositories
              .flatMap((repository) =>
                splitLines(
                  repository.mergeRequests,
                ),
              )
              .join("\n"),
          }
          : item,
      ),
    );

    setTicketErrors((previous) => ({
      ...previous,

      [id]: (previous[id] || []).filter(
        (field) =>
          ![
            "repository",
            "repositories",
            "mrLink",
          ].includes(field),
      ),
    }));
  };

  // ========================================
  // UPDATE DIGITECH REVIEWS
  // ========================================

  const handleReviewsChange = (
    id: string,
    digitechReviews: ReleaseReviewDraft[],
  ) => {
    setTicketItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
            ...item,

            digitechReviews,

            ...getLatestReviewFields(
              digitechReviews,
            ),
          }
          : item,
      ),
    );

    setTicketErrors((previous) => ({
      ...previous,

      [id]: (previous[id] || []).filter(
        (field) =>
          field !== "digitechReviews",
      ),
    }));
  };

  // ========================================
  // UPDATE SHARED RELEASE INFORMATION
  // ========================================

  const handleChangeRelease = (
    field: keyof ReleaseInformation,
    value: string,
  ) => {
    setReleaseInfo((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ========================================
  // SUBMIT
  // ========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (busy) return;

    setFormError("");
    setTicketErrors({});

    if (
      !releaseInfo.releaseDate ||
      !releaseInfo.releaseTime ||
      !releaseInfo.releasedBy
    ) {
      setFormError(
        "Mohon lengkapi tanggal, waktu release, dan Released By.",
      );

      return;
    }

    const errors: Record<string, string[]> = {};

    ticketItems.forEach((item) => {
      const invalidFields = requiredFields
        .filter(
          (field) =>
            !String(item[field] || "").trim(),
        )
        .map(String);

      // Validate Ticket Link
      if (
        item.ticketLink.trim() &&
        !isValidUrl(item.ticketLink.trim())
      ) {
        invalidFields.push("ticketLink");
      }

      // Validate Repositories
      if (
        item.repositories.length === 0 ||
        item.repositories.some(
          (repository) =>
            !repository.releaseStatus ||
            splitLines(
              repository.mergeRequests,
            ).some(
              (url) => !isValidUrl(url),
            ),
        )
      ) {
        invalidFields.push("repositories");
      }

      // Validate Digitech Reviews
      const hasInvalidReview = (
        item.digitechReviews ?? []
      ).some(
        (review) =>
          !review.id &&
          (
            !review.reviewDate ||
            !review.reviewerId ||
            !review.reviewStatusId
          ),
      );

      if (hasInvalidReview) {
        invalidFields.push(
          "digitechReviews",
        );
      }

      if (invalidFields.length) {
        errors[item.id] = invalidFields;
      }
    });

    if (Object.keys(errors).length > 0) {
      setTicketErrors(errors);

      setFormError(
        "Terdapat informasi tiket yang belum lengkap atau URL yang tidak valid. Silakan periksa card yang ditandai merah.",
      );

      return;
    }

    // Validate Duplicate Tickets
    const ticketCodes = ticketItems.map(
      (item) =>
        item.ticketId.trim().toUpperCase(),
    );

    if (
      new Set(ticketCodes).size !==
      ticketCodes.length
    ) {
      setFormError(
        "Terdapat Ticket ID yang sama dalam aktivitas release ini.",
      );

      return;
    }

    const updatedAt =
      new Date().toISOString();

    const payload: ReleaseTicket[] =
      ticketItems.map((item) => ({
        ...item,

        id: isEdit
          ? item.id
          : crypto.randomUUID(),

        ticketId: isEdit
          ? item.ticketId
          : item.ticketId.trim().toUpperCase(),

        title: item.title.trim(),

        releaseDate:
          releaseInfo.releaseDate,

        releaseTime:
          releaseInfo.releaseTime,

        releasedBy:
          releaseInfo.releasedBy,

        lastUpdated: updatedAt,
      }));

    try {
      // Validate API Payload
      payload.forEach(mapReleasePayload);

      setSubmitting(true);

      await onSave(payload);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Failed to save release.",
      );
    } finally {
      setSubmitting(false);
    }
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
      onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Layers size={17} />

            <span>
              <strong className="text-slate-800">
                {ticketItems.length}
              </strong>{" "}
              Ticket
              {ticketItems.length > 1
                ? "s"
                : ""}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="create-release-form"
              disabled={busy}
              className="flex items-center gap-2 rounded-lg bg-[#C7091C] px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-[#900B12] disabled:opacity-50"
            >
              {busy ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {busy
                ? "Saving..."
                : isEdit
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
        <fieldset
          disabled={busy}
          className="min-w-0 space-y-6"
        >
          {/* RELEASE HEADER */}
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
                {/* RELEASE DATE */}
                <label className="block min-w-0">
                  <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <CalendarDays size={15} />
                    Release Date

                    <span className="text-red-600">
                      *
                    </span>
                  </span>

                  <input
                    type="date"
                    value={
                      releaseInfo.releaseDate
                    }
                    onChange={(event) =>
                      handleChangeRelease(
                        "releaseDate",
                        event.target.value,
                      )
                    }
                    className={inputClass}
                  />
                </label>

                {/* RELEASE TIME */}
                <label className="block min-w-0">
                  <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <Clock3 size={15} />
                    Time (WITA)

                    <span className="text-red-600">
                      *
                    </span>
                  </span>

                  <input
                    type="time"
                    value={
                      releaseInfo.releaseTime
                    }
                    onChange={(event) =>
                      handleChangeRelease(
                        "releaseTime",
                        event.target.value,
                      )
                    }
                    className={inputClass}
                  />
                </label>

                {/* RELEASED BY */}
                <label className="block min-w-0">
                  <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <UserRound size={15} />
                    Released By

                    <span className="text-red-600">
                      *
                    </span>
                  </span>

                  <select
                    value={
                      releaseInfo.releasedBy
                    }
                    onChange={(event) =>
                      handleChangeRelease(
                        "releasedBy",
                        event.target.value,
                      )
                    }
                    className={inputClass}
                  >
                    <option value="">
                      Select PIC
                    </option>

                    {releaseMembers.map(
                      (value) => (
                        <option
                          key={value}
                          value={value}
                        >
                          {value}
                        </option>
                      ),
                    )}
                  </select>
                </label>
              </div>
            </div>
          </section>

          {/* VALIDATION ERROR */}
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

          {/* TICKET SECTION HEADER */}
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

          {/* MULTIPLE TICKET CARDS */}
          <div className="space-y-4">
            {ticketItems.map(
              (item, index) => (
                <ReleaseTicketCard
                  key={item.id}
                  ticket={item}
                  index={index}
                  masterData={masterData}
                  removable={ !isEdit &&  ticketItems.length > 1}
                  onChange={
                    handleChangeTicket
                  }
                  onRepositoriesChange={
                    handleRepositoriesChange
                  }
                  onReviewsChange={
                    handleReviewsChange
                  }
                  onRemove={() =>
                    handleRemoveTicket(
                      item.id,
                    )
                  }
                  errorFields={
                    ticketErrors[item.id] || []
                  }
                />
              ),
            )}
          </div>

          {/* ADD MORE TICKETS */}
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
        </fieldset>
      </form>
    </Drawer>
  );
}