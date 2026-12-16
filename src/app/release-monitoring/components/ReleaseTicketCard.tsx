"use client";

import {
  useId,
  useState,
  type ReactNode,
} from "react";

import {
  Ticket,
  FileText,
  ClipboardList,
  ClipboardCheck,
  Rocket,
  ChevronDown,
  ChevronUp,
  Trash2,
  Flag,
  Link2,
  Info,
  GitBranch,
  Plus,
  X,
  type LucideIcon,
} from "lucide-react";

import {
  getMasterId,
  getMasterLabel,
  splitSelections,
} from "../helpers/release.helpers";

import type {
  ReleaseTicket,
  ReleaseTextField,
  ReleaseRepositoryDraft,
  ReleaseReviewDraft,
} from "../types/release.types";

// ==========================================
// TYPES
// ==========================================

interface ReleaseTicketCardProps {
  ticket: ReleaseTicket;
  index: number;
  masterData: Record<string, string[]>;
  removable: boolean;

  onChange: (
    id: string,
    field: ReleaseTextField,
    value: string,
  ) => void;

  onRepositoriesChange: (
    id: string,
    repositories: ReleaseRepositoryDraft[],
  ) => void;

  onReviewsChange: (
    id: string,
    reviews: ReleaseReviewDraft[],
  ) => void;

  onRemove: () => void;
  errorFields?: string[];
}

interface FormFieldProps {
  id?: string;
  label: string;
  description?: string;
  tooltip?: string;
  required?: boolean;
  fullWidth?: boolean;
  error?: boolean;
  children: ReactNode;
}

type TabKey =
  | "information"
  | "custodian"
  | "review"
  | "release";

// ==========================================
// STYLES
// ==========================================

const inputClass = `
  mt-2 w-full rounded-lg border border-slate-200
  bg-white px-3.5 py-2.5 text-sm text-slate-800
  shadow-sm outline-none transition-all duration-200
  placeholder:text-slate-400
  hover:border-slate-300
  focus:border-[#C7091C]
  focus:ring-2 focus:ring-red-100
  disabled:cursor-not-allowed
  disabled:bg-slate-100
  read-only:bg-slate-100
`;

const priorityStyles: Record<string, string> = {
  CRITICAL: "text-red-900 bg-red-50",
  HIGH: "text-red-600 bg-orange-50",
  MEDIUM: "text-amber-600 bg-amber-50",
  LOW: "text-green-600 bg-green-50",
};

// ==========================================
// TABS
// ==========================================

const tabs: {
  key: TabKey;
  label: string;
  icon: LucideIcon;
}[] = [
    {
      key: "information",
      label: "Information",
      icon: FileText,
    },
    {
      key: "custodian",
      label: "Custodian",
      icon: ClipboardList,
    },
    {
      key: "review",
      label: "Digitech Review",
      icon: ClipboardCheck,
    },
    {
      key: "release",
      label: "Release",
      icon: Rocket,
    },
  ];

const tabFields: Record<TabKey, string[]> = {
  information: [
    "ticketId",
    "title",
    "source",
    "sprint",
    "module",
    "repository",
    "releaseType",
    "ticketLink",
    "featureDescription",
    "background",
  ],

  custodian: [
    "priority",
    "requestTo",
    "requestVia",
  ],

  review: [
    "digitechReviews",
  ],

  release: [
    "developerPic",
    "qaStatus",
    "releaseStatus",
    "repositories",
    "impact",
    "remarks",
  ],
};

// ==========================================
// TOOLTIP
// ==========================================

function FieldTooltip({
  content,
}: {
  content: string;
}) {
  const tooltipId = useId();

  return (
    <div className="group relative inline-flex items-center">
      <button
        type="button"
        aria-label="Field information"
        aria-describedby={tooltipId}
        className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-slate-500 outline-none transition-colors hover:bg-red-50 hover:text-[#C7091C] focus:bg-red-50 focus:text-[#C7091C]"
      >
        <Info size={14} strokeWidth={2} />
      </button>

      <div
        id={tooltipId}
        role="tooltip"
        className="
          pointer-events-none invisible absolute
          right-0 top-full z-50 mt-2
          w-60 rounded-lg bg-slate-900
          px-3.5 py-3 text-xs font-normal
          leading-relaxed text-white shadow-xl
          opacity-0 transition-all duration-200
          group-hover:visible group-hover:opacity-100
          group-focus-within:visible
          group-focus-within:opacity-100
        "
      >
        <div className="absolute -top-1 right-2 h-2 w-2 rotate-45 bg-slate-900" />

        {content}
      </div>
    </div>
  );
}

// ==========================================
// FORM FIELD
// ==========================================

function FormField({
  id,
  label,
  description,
  tooltip,
  required = false,
  fullWidth = false,
  error = false,
  children,
}: FormFieldProps) {
  return (
    <div
      className={`min-w-0 ${fullWidth ? "sm:col-span-2" : ""
        }`}
    >
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-semibold text-slate-700"
        >
          {label}

          {required && (
            <span className="ml-1 text-[#C7091C]">
              *
            </span>
          )}
        </label>

        {tooltip && (
          <FieldTooltip content={tooltip} />
        )}
      </div>

      {description && (
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      )}

      {children}

      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600">
          Periksa kembali field ini.
        </p>
      )}
    </div>
  );
}

// ==========================================
// SECTION HEADER
// ==========================================

function SectionHeader({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-[#C7091C]">
        <Icon size={19} strokeWidth={1.8} />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-900">
          {title}
        </h3>

        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

// ==========================================
// SELECTED CHIP
// ==========================================

function SelectedChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-2 rounded-md border border-red-100 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-[#C7091C]">
      {label}

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="rounded-sm p-0.5 transition-colors hover:bg-red-200"
      >
        <X size={12} />
      </button>
    </span>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function ReleaseTicketCard({
  ticket,
  index,
  masterData,
  removable,
  onChange,
  onRepositoriesChange,
  onReviewsChange,
  onRemove,
  errorFields = [],
}: ReleaseTicketCardProps) {
  const baseId = useId();

  const [expanded, setExpanded] =
    useState(true);

  const [activeTab, setActiveTab] =
    useState<TabKey>("information");

  const isEdit = Boolean(ticket.apiId);

  const repositories =
    ticket.repositories ?? [];

  const reviews =
    ticket.digitechReviews ?? [];

  // ========================================
  // ADD DIGITECH REVIEW
  // ========================================

  const handleAddReview = () => {
    onReviewsChange(ticket.id, [
      ...reviews,
      {
        clientId: crypto.randomUUID(),
        reviewDate: "",
        reviewerId: null,
        reviewStatusId: null,
        feedback: "",
      },
    ]);
  };

  // ========================================
  // UPDATE DIGITECH REVIEW
  // ========================================

  const handleUpdateReview = (
    clientId: string,
    patch: Partial<ReleaseReviewDraft>,
  ) => {
    onReviewsChange(
      ticket.id,
      reviews.map((review) =>
        review.clientId === clientId
          ? {
            ...review,
            ...patch,
          }
          : review,
      ),
    );
  };

  // ========================================
  // REMOVE DIGITECH REVIEW
  // ========================================

  const handleRemoveReview = (
    clientId: string,
  ) => {
    // Review yang sudah tersimpan tidak
    // dihapus karena belum ada delete API.
    onReviewsChange(
      ticket.id,
      reviews.filter(
        (review) =>
          Boolean(review.id) ||
          review.clientId !== clientId,
      ),
    );
  };

  // ========================================
  // DIGITECH MASTER OPTIONS
  // ========================================

  const getReviewOptions = (
    category: string,
    current: number | null,
  ) => {
    const ids = new Set(
      (masterData[category] ?? [])
        .map((label) =>
          getMasterId(category, label),
        )
        .filter((id) => id > 0),
    );

    if (current) {
      ids.add(current);
    }

    return [...ids].map((id) => ({
      id,
      label: getMasterLabel(category, id),
    }));
  };

  // ========================================
  // ALL REPOSITORY VALIDATION
  // ========================================

  const allRepositoryId = getMasterId(
    "Repositories",
    "ALL REPOSITORY",
  );

  const isAllRepositorySelected =
    allRepositoryId > 0 &&
    repositories.some(
      (repository) =>
        repository.repositoryId ===
        allRepositoryId,
    );

  const availableRepositories = (
    masterData.Repositories || []
  ).filter((label) => {
    const id = getMasterId(
      "Repositories",
      label,
    );

    if (!id) return false;

    if (isAllRepositorySelected) {
      return false;
    }

    if (
      repositories.length > 0 &&
      id === allRepositoryId
    ) {
      return false;
    }

    return !repositories.some(
      (repository) =>
        repository.repositoryId === id,
    );
  });

  // ========================================
  // UPDATE FIELD
  // ========================================

  const update = (
    field: ReleaseTextField,
    value: string,
  ) => {
    onChange(ticket.id, field, value);
  };

  const getInputClass = (
    field: ReleaseTextField,
  ) => {
    return `${inputClass} ${errorFields.includes(field)
        ? "!border-red-400 bg-red-50/30"
        : ""
      }`;
  };

  // ========================================
  // SINGLE SELECT
  // ========================================

  const renderSelect = (
    field: ReleaseTextField,
    label: string,
    category: string,
    description: string,
    required = false,
    fullWidth = false,
  ) => {
    const id = `${baseId}-${field}`;

    const currentValue =
      ticket[field] || "";

    const options = [
      ...new Set([
        ...(masterData[category] || []),

        ...(currentValue
          ? [currentValue]
          : []),
      ]),
    ];

    return (
      <FormField
        id={id}
        label={label}
        description={description}
        tooltip={`Pilih ${label} berdasarkan master data yang tersedia.`}
        required={required}
        fullWidth={fullWidth}
        error={errorFields.includes(field)}
      >
        <select
          id={id}
          value={currentValue}
          disabled={
            isEdit && field === "source"
          }
          onChange={(event) =>
            update(field, event.target.value)
          }
          className={getInputClass(field)}
        >
          <option value="">
            Select {label}
          </option>

          {options.map((value) => (
            <option
              key={value}
              value={value}
            >
              {value}
            </option>
          ))}
        </select>
      </FormField>
    );
  };

  // ========================================
  // MULTIPLE SELECT
  // ========================================

  const renderMultiSelect = (
    field: ReleaseTextField,
    label: string,
    category: string,
    description: string,
    required = false,
    fullWidth = false,
  ) => {
    const id = `${baseId}-${field}`;

    const selected = splitSelections(
      ticket[field],
    );

    const options = (
      masterData[category] || []
    ).filter(
      (value) => !selected.includes(value),
    );

    const handleSelect = (
      value: string,
    ) => {
      if (!value) return;

      update(
        field,
        [...selected, value].join(", "),
      );
    };

    const handleRemove = (
      value: string,
    ) => {
      update(
        field,
        selected
          .filter((item) => item !== value)
          .join(", "),
      );
    };

    return (
      <FormField
        id={id}
        label={label}
        description={description}
        tooltip="Kamu dapat memilih lebih dari satu data. Klik icon X untuk menghapus pilihan."
        required={required}
        fullWidth={fullWidth}
        error={errorFields.includes(field)}
      >
        <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50/50 p-3">
          {selected.length > 0 ? (
            <div className="mb-3 flex flex-wrap gap-2">
              {selected.map((value) => (
                <SelectedChip
                  key={value}
                  label={value}
                  onRemove={() =>
                    handleRemove(value)
                  }
                />
              ))}
            </div>
          ) : (
            <p className="mb-2 text-xs text-slate-400">
              Belum ada pilihan.
            </p>
          )}

          <select
            id={id}
            value=""
            disabled={options.length === 0}
            onChange={(event) =>
              handleSelect(
                event.target.value,
              )
            }
            className={`${getInputClass(field)} !mt-0`}
          >
            <option value="">
              {options.length === 0
                ? "All options selected"
                : `Select ${label}`}
            </option>

            {options.map((value) => (
              <option
                key={value}
                value={value}
              >
                {value}
              </option>
            ))}
          </select>
        </div>
      </FormField>
    );
  };

  // ========================================
  // TEXTAREA
  // ========================================

  const renderTextArea = (
    field: ReleaseTextField,
    label: string,
    description: string,
    placeholder: string,
    rows = 3,
  ) => {
    const id = `${baseId}-${field}`;

    return (
      <FormField
        id={id}
        label={label}
        description={description}
        fullWidth
        error={errorFields.includes(field)}
      >
        <textarea
          id={id}
          value={ticket[field] || ""}
          onChange={(event) =>
            update(field, event.target.value)
          }
          placeholder={placeholder}
          rows={rows}
          className={`${getInputClass(field)} resize-y`}
        />
      </FormField>
    );
  };

  // ========================================
  // ADD REPOSITORY
  // ========================================

  const handleAddRepository = (
    label: string,
  ) => {
    const repositoryId = getMasterId(
      "Repositories",
      label,
    );

    if (!repositoryId) return;

    if (
      repositories.some(
        (item) =>
          item.repositoryId === repositoryId,
      )
    ) {
      return;
    }

    if (isAllRepositorySelected) {
      return;
    }

    if (
      repositoryId === allRepositoryId &&
      repositories.length > 0
    ) {
      return;
    }

    onRepositoriesChange(ticket.id, [
      ...repositories,
      {
        repositoryId,
        tags: "",
        mergeRequests: "",
        releaseStatus:
          ticket.releaseStatus || "DONE",
        remarks: "",
      },
    ]);
  };

  // ========================================
  // REMOVE REPOSITORY
  // ========================================

  const handleRemoveRepository = (
    repositoryId: number,
  ) => {
    onRepositoriesChange(
      ticket.id,
      repositories.filter(
        (item) =>
          item.repositoryId !== repositoryId,
      ),
    );
  };

  // ========================================
  // UPDATE REPOSITORY
  // ========================================

  const handleUpdateRepository = (
    repositoryId: number,
    field: Exclude<
      keyof ReleaseRepositoryDraft,
      "repositoryId"
    >,
    value: string,
  ) => {
    onRepositoriesChange(
      ticket.id,
      repositories.map((item) =>
        item.repositoryId === repositoryId
          ? {
            ...item,
            [field]: value,
          }
          : item,
      ),
    );
  };

  return (
    <section
      className={`
        rounded-xl border bg-white shadow-sm
        transition-all duration-200
        ${errorFields.length
          ? "border-red-300"
          : "border-slate-200"
        }
      `}
    >
      {/* ================================== */}
      {/* CARD HEADER */}
      {/* ================================== */}

      <div className="rounded-t-xl border-l-4 border-[#C7091C] bg-gradient-to-r from-slate-50 to-white px-5 py-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-[#C7091C]">
            <Ticket
              size={22}
              strokeWidth={1.8}
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setExpanded(!expanded)
            }
            aria-expanded={expanded}
            className="min-w-0 flex-1 text-left"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#C7091C]">
                {ticket.ticketId ||
                  `New Ticket ${index + 1}`}
              </span>

              {ticket.releaseStatus && (
                <span className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-600">
                  {ticket.releaseStatus}
                </span>
              )}
            </div>

            <h3 className="mt-1.5 break-words text-sm font-semibold leading-relaxed text-slate-800">
              {ticket.title ||
                "Enter ticket information"}
            </h3>
          </button>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() =>
                setExpanded(!expanded)
              }
              aria-label={
                expanded
                  ? "Collapse ticket"
                  : "Expand ticket"
              }
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 shadow-sm transition-colors hover:bg-slate-100"
            >
              {expanded ? (
                <ChevronUp size={17} />
              ) : (
                <ChevronDown size={17} />
              )}
            </button>

            {removable && (
              <button
                type="button"
                onClick={onRemove}
                title="Remove Ticket"
                aria-label="Remove Ticket"
                className="rounded-lg border border-red-100 bg-red-50 p-2 text-[#C7091C] transition-colors hover:bg-red-100"
              >
                <Trash2 size={17} />
              </button>
            )}
          </div>
        </div>
      </div>

      {expanded && (
        <>
          {/* TAB NAVIGATION */}

          <div className="overflow-x-auto border-y border-slate-100 bg-slate-50/50 px-3">
            <div className="flex min-w-max items-center gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;

                const isActive =
                  activeTab === tab.key;

                const hasError =
                  tabFields[tab.key].some(
                    (field) =>
                      errorFields.includes(field),
                  );

                return (
                  <button
                    key={tab.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() =>
                      setActiveTab(tab.key)
                    }
                    className={`
                      relative flex items-center gap-2
                      border-b-2 px-4 py-4 text-xs
                      font-semibold transition-all
                      ${isActive
                        ? "border-[#C7091C] bg-white text-[#C7091C]"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                      }
                    `}
                  >
                    <Icon size={15} />

                    {tab.label}

                    {tab.key === "review" &&
                      reviews.length > 0 && (
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold">
                          {reviews.length}
                        </span>
                      )}

                    {hasError && (
                      <span className="h-2 w-2 rounded-full bg-red-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* TAB CONTENT */}

          <div className="p-5 sm:p-6">
            {/* ============================== */}
            {/* INFORMATION */}
            {/* ============================== */}

            {activeTab === "information" && (
              <>
                <SectionHeader
                  title="Ticket Information"
                  description="Lengkapi identitas tiket serta informasi fitur yang akan di-release."
                  icon={FileText}
                />

                <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2">
                  <FormField
                    id={`${baseId}-ticketId`}
                    label="Ticket ID"
                    description="Nomor identifikasi tiket."
                    tooltip="Gunakan Ticket ID sesuai sistem ticketing. Ticket ID tidak dapat diubah setelah disimpan."
                    required
                    error={errorFields.includes(
                      "ticketId",
                    )}
                  >
                    <input
                      id={`${baseId}-ticketId`}
                      type="text"
                      value={ticket.ticketId}
                      readOnly={isEdit}
                      onChange={(event) =>
                        update(
                          "ticketId",
                          event.target.value.toUpperCase(),
                        )
                      }
                      placeholder="FMS-0000"
                      className={getInputClass(
                        "ticketId",
                      )}
                    />
                  </FormField>

                  {renderSelect(
                    "source",
                    "Source",
                    "Sources",
                    "Aplikasi atau sistem asal tiket.",
                    true,
                  )}

                  <FormField
                    id={`${baseId}-title`}
                    label="Ticket Title"
                    description="Judul fitur, perbaikan, atau pekerjaan yang di-release."
                    tooltip="Gunakan judul sesuai sistem ticketing."
                    required
                    fullWidth
                    error={errorFields.includes(
                      "title",
                    )}
                  >
                    <textarea
                      id={`${baseId}-title`}
                      value={ticket.title}
                      onChange={(event) =>
                        update(
                          "title",
                          event.target.value,
                        )
                      }
                      rows={2}
                      placeholder="Enter ticket title..."
                      className={`${getInputClass("title")} resize-y`}
                    />
                  </FormField>

                  {renderSelect(
                    "sprint",
                    "Sprint",
                    "Sprints",
                    "Sprint pengerjaan tiket.",
                    true,
                  )}

                  {renderMultiSelect(
                    "module",
                    "Module",
                    "Modules",
                    "Modul aplikasi yang terdampak.",
                    true,
                  )}

                  {/* REPOSITORY */}

                  <FormField
                    id={`${baseId}-repository`}
                    label="Repository"
                    description="Repository yang terlibat dalam deployment."
                    tooltip="Pilih satu atau beberapa repository. ALL REPOSITORY hanya dapat dipilih secara terpisah."
                    required
                    error={errorFields.includes(
                      "repository",
                    )}
                  >
                    <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50/50 p-3">
                      {repositories.length > 0 ? (
                        <div className="mb-3 flex flex-wrap gap-2">
                          {repositories.map(
                            (repository) => (
                              <SelectedChip
                                key={
                                  repository.repositoryId
                                }
                                label={getMasterLabel(
                                  "Repositories",
                                  repository.repositoryId,
                                )}
                                onRemove={() =>
                                  handleRemoveRepository(
                                    repository.repositoryId,
                                  )
                                }
                              />
                            ),
                          )}
                        </div>
                      ) : (
                        <p className="mb-2 text-xs text-slate-400">
                          Belum ada repository.
                        </p>
                      )}

                      <select
                        id={`${baseId}-repository`}
                        value=""
                        disabled={
                          isAllRepositorySelected ||
                          availableRepositories.length === 0
                        }
                        onChange={(event) =>
                          handleAddRepository(
                            event.target.value,
                          )
                        }
                        className={`${getInputClass("repository")} !mt-0`}
                      >
                        <option value="">
                          {isAllRepositorySelected
                            ? "All repositories selected"
                            : availableRepositories.length === 0
                              ? "No repository available"
                              : "Select Repository"}
                        </option>

                        {availableRepositories.map(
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

                      {isAllRepositorySelected && (
                        <div className="mt-3 flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3">
                          <Info
                            size={16}
                            className="mt-0.5 shrink-0 text-blue-600"
                          />

                          <p className="text-xs leading-relaxed text-blue-700">
                            ALL REPOSITORY mencakup seluruh
                            repository. Hapus pilihan ini
                            untuk memilih repository secara
                            individual.
                          </p>
                        </div>
                      )}
                    </div>
                  </FormField>

                  {renderMultiSelect(
                    "releaseType",
                    "Release Type",
                    "Release Types",
                    "Kategori perubahan pada aktivitas release.",
                    true,
                  )}

                  {/* TICKET LINK */}

                  <FormField
                    id={`${baseId}-ticketLink`}
                    label="Ticket Link"
                    description="URL tiket pada ClickUp atau platform ticketing lainnya."
                    tooltip="Link digunakan untuk membuka dokumentasi dan aktivitas tiket terkait."
                    fullWidth
                    error={errorFields.includes(
                      "ticketLink",
                    )}
                  >
                    <div className="relative mt-2">
                      <Link2
                        size={17}
                        className="absolute left-3.5 top-3 text-slate-400"
                      />

                      <input
                        id={`${baseId}-ticketLink`}
                        type="url"
                        value={ticket.ticketLink}
                        onChange={(event) =>
                          update(
                            "ticketLink",
                            event.target.value,
                          )
                        }
                        placeholder="https://app.clickup.com/..."
                        className={`${getInputClass("ticketLink")} !mt-0 pl-10`}
                      />
                    </div>
                  </FormField>

                  {renderTextArea(
                    "featureDescription",
                    "Deskripsi Fitur",
                    "Jelaskan fungsi dan perubahan yang diimplementasikan.",
                    "Tuliskan deskripsi fitur secara lengkap...",
                    4,
                  )}

                  {renderTextArea(
                    "background",
                    "Latar Belakang",
                    "Jelaskan permasalahan atau kebutuhan yang mendasari perubahan.",
                    "Tuliskan kondisi existing dan permasalahan...",
                    4,
                  )}
                </div>
              </>
            )}

            {/* ============================== */}
            {/* CUSTODIAN */}
            {/* ============================== */}

            {activeTab === "custodian" && (
              <>
                <SectionHeader
                  title="Custodian Request"
                  description="Catat informasi permintaan dan tingkat prioritas yang diberikan oleh Custodian."
                  icon={ClipboardList}
                />

                <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2">
                  <FormField
                    label="Prioritas (Usulan Custodian)"
                    description="Tingkat urgensi berdasarkan kebutuhan operasional."
                    tooltip="Prioritas menunjukkan seberapa penting permintaan Custodian untuk segera ditindaklanjuti."
                    fullWidth
                  >
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      {[
                        ...new Set([
                          ...(masterData.Priorities || [
                            "CRITICAL",
                            "HIGH",
                            "MEDIUM",
                            "LOW",
                          ]),

                          ...(ticket.priority
                            ? [ticket.priority]
                            : []),
                        ]),
                      ].map((value) => {
                        const isSelected =
                          ticket.priority === value;

                        return (
                          <button
                            key={value}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() =>
                              update(
                                "priority",
                                isSelected
                                  ? ""
                                  : value,
                              )
                            }
                            className={`
                              flex items-center gap-3
                              rounded-xl border p-3.5
                              text-sm font-semibold
                              transition-all
                              ${isSelected
                                ? "border-[#C7091C] bg-red-50/50 ring-2 ring-red-100"
                                : "border-slate-200 bg-white hover:border-slate-300"
                              }
                            `}
                          >
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${priorityStyles[value] ||
                                "bg-slate-100 text-slate-600"
                                }`}
                            >
                              <Flag size={17} />
                            </div>

                            <span className="flex-1 text-left text-slate-700">
                              {value}
                            </span>

                            <span
                              className={`
                                flex h-4 w-4 items-center
                                justify-center rounded-full border
                                ${isSelected
                                  ? "border-[#C7091C]"
                                  : "border-slate-300"
                                }
                              `}
                            >
                              {isSelected && (
                                <span className="h-2 w-2 rounded-full bg-[#C7091C]" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </FormField>

                  {renderSelect(
                    "requestTo",
                    "Request To (Minergo)",
                    "Team Members",
                    "PIC Minergo yang menerima permintaan.",
                  )}

                  {renderSelect(
                    "requestVia",
                    "Request Via",
                    "Request Channels",
                    "Media atau forum penyampaian permintaan.",
                  )}
                </div>
              </>
            )}

            {/* ============================== */}
            {/* DIGITECH REVIEW */}
            {/* ============================== */}

            {activeTab === "review" && (
              <>
                <SectionHeader
                  title="Digitech Review"
                  description="Dokumentasikan seluruh hasil review, feedback, dan persetujuan dari pihak Digitech."
                  icon={ClipboardCheck}
                />

                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-800">
                      Review History
                    </h4>

                    <p className="mt-1 text-xs text-slate-500">
                      {reviews.length} review
                      tercatat pada tiket ini.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddReview}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#C7091C] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#900B12]"
                  >
                    <Plus size={16} />
                    Add Review
                  </button>
                </div>

                {/* EMPTY STATE */}

                {!reviews.length && (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400">
                      <ClipboardCheck size={26} />
                    </div>

                    <h4 className="text-sm font-semibold text-slate-700">
                      No Digitech Review
                    </h4>

                    <p className="mt-1 text-xs text-slate-500">
                      Belum ada review Digitech
                      pada tiket ini.
                    </p>

                    <button
                      type="button"
                      onClick={handleAddReview}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-semibold text-[#C7091C] hover:bg-red-100"
                    >
                      <Plus size={15} />
                      Add First Review
                    </button>
                  </div>
                )}

                {/* MULTIPLE REVIEW CARDS */}

                <div className="space-y-5">
                  {reviews.map(
                    (review, reviewIndex) => {
                      const fieldId =
                        `${baseId}-${review.clientId}`;

                      const invalid =
                        errorFields.includes(
                          "digitechReviews",
                        ) && !review.id;

                      return (
                        <section
                          key={review.clientId}
                          className="overflow-visible rounded-xl border border-slate-200 bg-white shadow-sm"
                        >
                          {/* REVIEW HEADER */}

                          <div className="flex items-center justify-between gap-3 rounded-t-xl border-b border-slate-200 bg-slate-50 px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-[#C7091C]">
                                <ClipboardCheck
                                  size={19}
                                />
                              </div>

                              <div>
                                <h4 className="text-sm font-semibold text-slate-800">
                                  Review {reviewIndex + 1}
                                </h4>

                                <p className="mt-1 text-xs text-slate-500">
                                  {review.id
                                    ? "Existing Digitech review"
                                    : "New Digitech review"}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {review.id ? (
                                <span className="rounded-md border border-green-100 bg-green-50 px-2.5 py-1.5 text-xs font-semibold text-green-700">
                                  Saved
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  title="Remove Review"
                                  aria-label="Remove Review"
                                  onClick={() =>
                                    handleRemoveReview(
                                      review.clientId,
                                    )
                                  }
                                  className="rounded-lg border border-red-100 bg-red-50 p-2 text-[#C7091C] transition hover:bg-red-100"
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* REVIEW FORM */}

                          <div className="grid grid-cols-1 gap-x-5 gap-y-6 p-5 sm:grid-cols-2">
                            {/* REVIEW DATE */}

                            <FormField
                              id={`${fieldId}-date`}
                              label="Tanggal Review"
                              description="Tanggal pelaksanaan review Digitech."
                              tooltip="Isi tanggal ketika review atau evaluasi dilakukan."
                              required={!review.id}
                              error={
                                invalid &&
                                !review.reviewDate
                              }
                              fullWidth
                            >
                              <input
                                id={`${fieldId}-date`}
                                type="date"
                                value={
                                  review.reviewDate
                                }
                                onChange={(event) =>
                                  handleUpdateReview(
                                    review.clientId,
                                    {
                                      reviewDate:
                                        event.target.value,
                                    },
                                  )
                                }
                                className={inputClass}
                              />
                            </FormField>

                            {/* REVIEWER */}

                            <FormField
                              id={`${fieldId}-reviewer`}
                              label="Reviewer Digitech"
                              description="PIC Digitech yang melakukan review."
                              tooltip="Pilih reviewer berdasarkan master data yang tersedia."
                              required={!review.id}
                              error={
                                invalid &&
                                !review.reviewerId
                              }
                            >
                              <select
                                id={`${fieldId}-reviewer`}
                                value={
                                  review.reviewerId ?? ""
                                }
                                onChange={(event) =>
                                  handleUpdateReview(
                                    review.clientId,
                                    {
                                      reviewerId:
                                        event.target.value
                                          ? Number(
                                            event.target.value,
                                          )
                                          : null,
                                    },
                                  )
                                }
                                className={inputClass}
                              >
                                <option value="">
                                  Select Reviewer
                                </option>

                                {getReviewOptions(
                                  "Digitech Reviewers",
                                  review.reviewerId,
                                ).map((option) => (
                                  <option
                                    key={option.id}
                                    value={option.id}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </FormField>

                            {/* REVIEW STATUS */}

                            <FormField
                              id={`${fieldId}-status`}
                              label="Status Review Digitech"
                              description="Status aktual hasil review."
                              tooltip="Pilih status berdasarkan hasil evaluasi, persetujuan, atau permintaan revisi."
                              required={!review.id}
                              error={
                                invalid &&
                                !review.reviewStatusId
                              }
                            >
                              <select
                                id={`${fieldId}-status`}
                                value={
                                  review.reviewStatusId ?? ""
                                }
                                onChange={(event) =>
                                  handleUpdateReview(
                                    review.clientId,
                                    {
                                      reviewStatusId:
                                        event.target.value
                                          ? Number(
                                            event.target.value,
                                          )
                                          : null,
                                    },
                                  )
                                }
                                className={inputClass}
                              >
                                <option value="">
                                  Select Status
                                </option>

                                {getReviewOptions(
                                  "Digitech Review Statuses",
                                  review.reviewStatusId,
                                ).map((option) => (
                                  <option
                                    key={option.id}
                                    value={option.id}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </FormField>

                            {/* FEEDBACK */}

                            <FormField
                              id={`${fieldId}-feedback`}
                              label="Feedback Digitech"
                              description="Catatan hasil evaluasi, tanggapan, persetujuan, atau permintaan perbaikan."
                              tooltip="Masukkan feedback untuk sesi review ini."
                              fullWidth
                            >
                              <textarea
                                id={`${fieldId}-feedback`}
                                rows={5}
                                value={review.feedback}
                                onChange={(event) =>
                                  handleUpdateReview(
                                    review.clientId,
                                    {
                                      feedback:
                                        event.target.value,
                                    },
                                  )
                                }
                                placeholder="Tuliskan hasil review dan tanggapan Digitech..."
                                className={`${inputClass} resize-y`}
                              />
                            </FormField>
                          </div>
                        </section>
                      );
                    },
                  )}
                </div>
              </>
            )}

            {/* ============================== */}
            {/* RELEASE */}
            {/* ============================== */}

            {activeTab === "release" && (
              <>
                <SectionHeader
                  title="Release Details"
                  description="Lengkapi informasi developer, QA, status deployment, dan setiap repository yang di-release."
                  icon={Rocket}
                />

                <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2">
                  {renderMultiSelect(
                    "developerPic",
                    "Developer PIC",
                    "Team Members",
                    "Developer yang bertanggung jawab terhadap pengerjaan tiket.",
                    true,
                    true,
                  )}

                  {renderSelect(
                    "qaStatus",
                    "QA Status",
                    "QA Statuses",
                    "Hasil pengujian sebelum release.",
                    true,
                  )}

                  {renderSelect(
                    "releaseStatus",
                    "Release Status",
                    "Release Statuses",
                    "Status keseluruhan aktivitas deployment.",
                    true,
                  )}

                  {/* REPOSITORY SECTION */}

                  <div className="space-y-4 sm:col-span-2">
                    <div className="flex items-center gap-3 border-t border-slate-100 pt-5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600">
                        <GitBranch size={19} />
                      </div>

                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-slate-800">
                          Repository Information
                        </h4>

                        <p className="mt-1 text-xs text-slate-500">
                          Detail deployment setiap repository.
                        </p>
                      </div>

                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600">
                        {repositories.length}
                      </span>
                    </div>

                    {/* EMPTY REPOSITORY */}

                    {!repositories.length && (
                      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                        <GitBranch
                          size={26}
                          className="mx-auto mb-2 text-slate-400"
                        />

                        <p className="text-sm font-medium text-slate-700">
                          No Repository Selected
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Pilih repository pada tab
                          Information terlebih dahulu.
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            setActiveTab(
                              "information",
                            )
                          }
                          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#C7091C] transition-colors hover:bg-red-100"
                        >
                          Select Repository
                        </button>
                      </div>
                    )}

                    {/* REPOSITORY CARDS */}

                    {repositories.map(
                      (
                        repository,
                        repositoryIndex,
                      ) => {
                        const prefix =
                          `${baseId}-repo-${repository.repositoryId}`;

                        const isAll =
                          repository.repositoryId ===
                          allRepositoryId;

                        const repositoryStatuses = [
                          ...new Set([
                            ...(masterData[
                              "Release Statuses"
                            ] || []),

                            ...(repository.releaseStatus
                              ? [
                                repository.releaseStatus,
                              ]
                              : []),
                          ]),
                        ];

                        return (
                          <section
                            key={
                              repository.repositoryId
                            }
                            className="rounded-xl border border-slate-200 bg-white shadow-sm"
                          >
                            {/* REPOSITORY HEADER */}

                            <div className="flex items-center justify-between rounded-t-xl border-b border-slate-200 bg-slate-50 px-4 py-3.5">
                              <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-[#C7091C]">
                                  <GitBranch
                                    size={17}
                                  />
                                </div>

                                <div>
                                  <h4 className="text-sm font-bold text-slate-800">
                                    {getMasterLabel(
                                      "Repositories",
                                      repository.repositoryId,
                                    )}
                                  </h4>

                                  <p className="mt-0.5 text-xs text-slate-500">
                                    {isAll
                                      ? "Seluruh repository"
                                      : `Repository ${repositoryIndex + 1}`}
                                  </p>
                                </div>
                              </div>

                              <button
                                type="button"
                                aria-label="Remove repository"
                                title="Remove Repository"
                                onClick={() =>
                                  handleRemoveRepository(
                                    repository.repositoryId,
                                  )
                                }
                                className="rounded-lg border border-red-100 bg-red-50 p-2 text-[#C7091C] transition-colors hover:bg-red-100"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>

                            {/* REPOSITORY FORM */}

                            <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-2">
                              {isAll && (
                                <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3 sm:col-span-2">
                                  <Info
                                    size={17}
                                    className="mt-0.5 shrink-0 text-blue-600"
                                  />

                                  <p className="text-xs leading-relaxed text-blue-700">
                                    Informasi release berikut
                                    dicatat untuk seluruh
                                    repository.
                                  </p>
                                </div>
                              )}

                              {/* TAGS */}

                              <FormField
                                id={`${prefix}-tags`}
                                label="Version / Tag"
                                description="Versi aplikasi yang di-deploy."
                                tooltip="Masukkan satu tag pada setiap baris."
                              >
                                <textarea
                                  id={`${prefix}-tags`}
                                  value={
                                    repository.tags
                                  }
                                  onChange={(event) =>
                                    handleUpdateRepository(
                                      repository.repositoryId,
                                      "tags",
                                      event.target.value,
                                    )
                                  }
                                  placeholder={
                                    "v2.15.0\nv2.15.1"
                                  }
                                  rows={3}
                                  className={`${inputClass} resize-y font-mono`}
                                />
                              </FormField>

                              {/* REPOSITORY STATUS */}

                              <FormField
                                id={`${prefix}-status`}
                                label="Repository Release Status"
                                description="Status deployment repository ini."
                                tooltip="Status repository dapat berbeda dengan status release keseluruhan."
                                required
                              >
                                <select
                                  id={`${prefix}-status`}
                                  value={
                                    repository.releaseStatus
                                  }
                                  onChange={(event) =>
                                    handleUpdateRepository(
                                      repository.repositoryId,
                                      "releaseStatus",
                                      event.target.value,
                                    )
                                  }
                                  className={inputClass}
                                >
                                  <option value="">
                                    Select Status
                                  </option>

                                  {repositoryStatuses.map(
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
                              </FormField>

                              {/* MERGE REQUESTS */}

                              <FormField
                                id={`${prefix}-mr`}
                                label="Merge Request Links"
                                description="Daftar merge request yang termasuk dalam deployment."
                                tooltip="Masukkan satu URL merge request pada setiap baris."
                                fullWidth
                              >
                                <textarea
                                  id={`${prefix}-mr`}
                                  value={
                                    repository.mergeRequests
                                  }
                                  onChange={(event) =>
                                    handleUpdateRepository(
                                      repository.repositoryId,
                                      "mergeRequests",
                                      event.target.value,
                                    )
                                  }
                                  rows={3}
                                  placeholder="https://gitlab.../merge_requests/..."
                                  className={`${inputClass} resize-y`}
                                />
                              </FormField>

                              {/* REPOSITORY REMARKS */}

                              <FormField
                                id={`${prefix}-remarks`}
                                label="Repository Remarks"
                                description="Catatan tambahan terkait deployment repository."
                                fullWidth
                              >
                                <textarea
                                  id={`${prefix}-remarks`}
                                  value={
                                    repository.remarks
                                  }
                                  onChange={(event) =>
                                    handleUpdateRepository(
                                      repository.repositoryId,
                                      "remarks",
                                      event.target.value,
                                    )
                                  }
                                  rows={2}
                                  placeholder="Tuliskan catatan deployment..."
                                  className={`${inputClass} resize-y`}
                                />
                              </FormField>
                            </div>
                          </section>
                        );
                      },
                    )}

                    {errorFields.includes(
                      "repositories",
                    ) && (
                        <p className="text-xs font-medium text-red-600">
                          Periksa informasi repository,
                          status, dan merge request.
                        </p>
                      )}
                  </div>

                  {/* IMPACT */}

                  {renderTextArea(
                    "impact",
                    "Impact",
                    "Dampak perubahan terhadap sistem, pengguna, maupun operasional.",
                    "Jelaskan dampak dari aktivitas release...",
                    3,
                  )}

                  {/* REMARKS */}

                  {renderTextArea(
                    "remarks",
                    "Release Remarks",
                    "Catatan hasil release, kendala, atau informasi tambahan.",
                    "Tuliskan catatan keseluruhan deployment...",
                    3,
                  )}
                </div>
              </>
            )}
          </div>

          {/* ================================== */}
          {/* CARD FOOTER */}
          {/* ================================== */}

          <div className="flex items-center justify-between rounded-b-xl border-t border-slate-100 bg-slate-50/60 px-5 py-3">
            <span className="text-xs font-medium text-slate-500">
              Ticket {index + 1}
            </span>

            {errorFields.length > 0 ? (
              <span className="rounded-md bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600">
                {errorFields.length} field perlu diperiksa
              </span>
            ) : (
              <span className="text-xs text-slate-500">
                {ticket.ticketId || "New Ticket"}
              </span>
            )}
          </div>
        </>
      )}
    </section>
  );
}