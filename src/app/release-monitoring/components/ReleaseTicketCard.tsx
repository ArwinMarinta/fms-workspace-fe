"use client";

import { useState, type ReactNode } from "react";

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
  type LucideIcon,
} from "lucide-react";

import type { ReleaseTicket } from "@/types/release";

interface ReleaseTicketCardProps {
  ticket: ReleaseTicket;
  index: number;
  masterData: Record<string, string[]>;
  removable: boolean;
  onChange: (
    id: string,
    field: keyof ReleaseTicket,
    value: string
  ) => void;
  onRemove: () => void;
  errorFields?: string[];
}

interface FormFieldProps {
  label: string;
  required?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

type TabKey =
  | "information"
  | "custodian"
  | "review"
  | "release";

const inputClass = `
  mt-1.5 w-full rounded-lg border border-slate-200
  bg-white px-3.5 py-2.5 text-sm text-slate-800
  outline-none transition-all
  placeholder:text-slate-400
  hover:border-slate-300
  focus:border-[#C7091C]
  focus:ring-2 focus:ring-red-100
`;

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
    "reviewDate",
    "reviewerDigitech",
    "reviewStatusDigitech",
    "feedbackDigitech",
  ],
  release: [
    "developerPic",
    "qaStatus",
    "releaseStatus",
    "version",
    "mrLink",
    "impact",
    "remarks",
  ],
};

const priorityStyles: Record<string, string> = {
  CRITICAL: "text-red-900",
  HIGH: "text-red-600",
  MEDIUM: "text-amber-600",
  LOW: "text-green-600",
};

function FormField({
  label,
  required,
  fullWidth,
  children,
}: FormFieldProps) {
  return (
    <label
      className={`block min-w-0 ${fullWidth ? "sm:col-span-2" : ""
        }`}
    >
      <span className="text-sm font-medium text-slate-700">
        {label}

        {required && (
          <span className="ml-1 text-red-600">*</span>
        )}
      </span>

      {children}
    </label>
  );
}

export default function ReleaseTicketCard({
  ticket,
  index,
  masterData,
  removable,
  onChange,
  onRemove,
  errorFields = [],
}: ReleaseTicketCardProps) {
  const [expanded, setExpanded] = useState(true);

  const [activeTab, setActiveTab] =
    useState<TabKey>("information");

  const update = (
    field: keyof ReleaseTicket,
    value: string
  ) => {
    onChange(ticket.id, field, value);
  };

  const getInputClass = (
    field: keyof ReleaseTicket
  ) => {
    return `${inputClass} ${errorFields.includes(field)
        ? "!border-red-400 bg-red-50/30"
        : ""
      }`;
  };

  const renderSelect = (
    field: keyof ReleaseTicket,
    label: string,
    category: string,
    required = false
  ) => {
    const currentValue = ticket[field] || "";

    const options = [
      ...new Set([
        ...(masterData[category] || []),
        ...(currentValue ? [currentValue] : []),
      ]),
    ];

    return (
      <FormField
        label={label}
        required={required}
      >
        <select
          value={currentValue}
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

        {errorFields.includes(field) && (
          <p className="mt-1 text-xs text-red-600">
            Field wajib diisi.
          </p>
        )}
      </FormField>
    );
  };

  const renderTextArea = (
    field: keyof ReleaseTicket,
    label: string,
    placeholder: string,
    rows = 3
  ) => (
    <FormField label={label} fullWidth>
      <textarea
        value={ticket[field] || ""}
        onChange={(event) =>
          update(field, event.target.value)
        }
        placeholder={placeholder}
        rows={rows}
        className={`${inputClass} resize-y`}
      />
    </FormField>
  );

  return (
    <section
      className={`
        overflow-hidden rounded-xl border
        bg-white shadow-sm transition-all
        ${errorFields.length
          ? "border-red-300"
          : "border-slate-200"
        }
      `}
    >
      {/* Card Header */}
      <div className="border-l-4 border-[#C7091C] bg-slate-50 px-4 py-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-[#C7091C]">
            <Ticket size={20} strokeWidth={1.8} />
          </div>

          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            className="min-w-0 flex-1 text-left"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#C7091C]">
                {ticket.ticketId || `New Ticket ${index + 1}`}
              </span>

              {ticket.releaseStatus && (
                <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                  {ticket.releaseStatus}
                </span>
              )}
            </div>

            <h3 className="mt-1 break-words text-sm font-semibold leading-relaxed text-slate-800">
              {ticket.title || "Enter ticket information"}
            </h3>
          </button>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              aria-label={
                expanded
                  ? "Collapse ticket"
                  : "Expand ticket"
              }
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-200"
            >
              {expanded ? (
                <ChevronUp size={18} />
              ) : (
                <ChevronDown size={18} />
              )}
            </button>

            {removable && (
              <button
                type="button"
                onClick={onRemove}
                title="Remove Ticket"
                aria-label="Remove Ticket"
                className="rounded-lg p-2 text-slate-400 hover:bg-red-100 hover:text-red-600"
              >
                <Trash2 size={17} />
              </button>
            )}
          </div>
        </div>
      </div>

      {expanded && (
        <>
          {/* Ticket Navigation */}
          <div className="overflow-x-auto border-y border-slate-100 px-3">
            <div className="flex min-w-max items-center gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;

                const hasError = tabFields[tab.key].some(
                  (field) => errorFields.includes(field)
                );

                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() =>
                      setActiveTab(tab.key)
                    }
                    className={`
                      relative flex items-center gap-2
                      border-b-2 px-3 py-3.5 text-xs
                      font-medium transition-all
                      ${isActive
                        ? "border-[#C7091C] text-[#C7091C]"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                      }
                    `}
                  >
                    <Icon size={15} />

                    {tab.label}

                    {hasError && (
                      <span className="h-2 w-2 rounded-full bg-red-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card Content */}
          <div className="p-5">
            {/* Ticket Information */}
            {activeTab === "information" && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField
                  label="Ticket ID"
                  required
                >
                  <input
                    type="text"
                    value={ticket.ticketId}
                    onChange={(event) =>
                      update(
                        "ticketId",
                        event.target.value.toUpperCase()
                      )
                    }
                    placeholder="FMS-0000"
                    className={getInputClass("ticketId")}
                  />
                </FormField>

                {renderSelect(
                  "source",
                  "Source",
                  "Sources",
                  true
                )}

                <FormField
                  label="Ticket Title"
                  required
                  fullWidth
                >
                  <textarea
                    value={ticket.title}
                    onChange={(event) =>
                      update("title", event.target.value)
                    }
                    rows={2}
                    placeholder="Enter ticket title..."
                    className={`${getInputClass("title")} resize-y`}
                  />
                </FormField>

                {renderSelect(
                  "module",
                  "Module",
                  "Modules",
                  true
                )}

                {renderSelect(
                  "repository",
                  "Repository",
                  "Repositories",
                  true
                )}

                {renderSelect(
                  "releaseType",
                  "Release Type",
                  "Release Types",
                  true
                )}

                <FormField
                  label="Ticket Link"
                  fullWidth
                >
                  <div className="relative mt-1.5">
                    <Link2
                      size={17}
                      className="absolute left-3.5 top-3 text-slate-400"
                    />

                    <input
                      type="url"
                      value={ticket.ticketLink || ""}
                      onChange={(event) =>
                        update(
                          "ticketLink",
                          event.target.value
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
                  "Jelaskan fitur atau perubahan yang di-release...",
                  4
                )}

                {renderTextArea(
                  "background",
                  "Latar Belakang / Masalah yang Diselesaikan",
                  "Jelaskan kondisi existing dan permasalahan...",
                  4
                )}
              </div>
            )}

            {/* Custodian Request */}
            {activeTab === "custodian" && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <p className="mb-3 text-sm font-medium text-slate-700">
                    Prioritas (Usulan Custodian)
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      ...new Set([
                        ...(masterData["Priorities"] || [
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
                              isSelected ? "" : value
                            )
                          }
                          className={`
                            flex items-center gap-2
                            rounded-lg border px-4 py-3
                            text-sm font-medium
                            transition-all
                            ${isSelected
                              ? "border-[#C7091C] bg-red-50 ring-1 ring-red-100"
                              : "border-slate-200 hover:border-slate-300"
                            }
                            ${priorityStyles[value] ||
                            "text-slate-700"
                            }
                          `}
                        >
                          <Flag size={16} />

                          <span className="flex-1 text-left">
                            {value}
                          </span>

                          <span
                            className={`
                              flex h-3.5 w-3.5
                              items-center justify-center
                              rounded-full border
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
                </div>

                {renderSelect(
                  "requestTo",
                  "Request To (Minergo)",
                  "Team Members"
                )}

                {renderSelect(
                  "requestVia",
                  "Request Via",
                  "Request Channels"
                )}
              </div>
            )}

            {/* Digitech Review */}
            {activeTab === "review" && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField label="Tanggal Review Digitech">
                  <input
                    type="date"
                    value={ticket.reviewDate || ""}
                    onChange={(event) =>
                      update(
                        "reviewDate",
                        event.target.value
                      )
                    }
                    className={inputClass}
                  />
                </FormField>

                {renderSelect(
                  "reviewerDigitech",
                  "Reviewer Digitech",
                  "Digitech Reviewers"
                )}

                {renderSelect(
                  "reviewStatusDigitech",
                  "Status Review Digitech",
                  "Digitech Review Statuses"
                )}

                {renderTextArea(
                  "feedbackDigitech",
                  "Catatan / Feedback Digitech",
                  "Tuliskan hasil review atau feedback Digitech...",
                  5
                )}
              </div>
            )}

            {/* Release Details */}
            {activeTab === "release" && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {renderSelect(
                  "developerPic",
                  "Developer PIC",
                  "Team Members"
                )}

                {renderSelect(
                  "qaStatus",
                  "QA Status",
                  "QA Statuses"
                )}

                {renderSelect(
                  "releaseStatus",
                  "Release Status",
                  "Release Statuses",
                  true
                )}

                <FormField label="Version / Tag">
                  <input
                    type="text"
                    value={ticket.version || ""}
                    onChange={(event) =>
                      update(
                        "version",
                        event.target.value
                      )
                    }
                    placeholder="v1.0.0"
                    className={inputClass}
                  />
                </FormField>

                <FormField
                  label="MR Release Link"
                  fullWidth
                >
                  <input
                    type="url"
                    value={ticket.mrLink || ""}
                    onChange={(event) =>
                      update(
                        "mrLink",
                        event.target.value
                      )
                    }
                    placeholder="https://gitlab..."
                    className={getInputClass("mrLink")}
                  />
                </FormField>

                {renderTextArea(
                  "impact",
                  "Impact",
                  "Dampak perubahan terhadap sistem..."
                )}

                {renderTextArea(
                  "remarks",
                  "Remarks",
                  "Catatan tambahan terkait release tiket..."
                )}
              </div>
            )}
          </div>

          {/* Card Footer */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-5 py-3">
            <span className="text-xs text-slate-400">
              Ticket {index + 1}
            </span>

            {errorFields.length > 0 ? (
              <span className="text-xs font-medium text-red-600">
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