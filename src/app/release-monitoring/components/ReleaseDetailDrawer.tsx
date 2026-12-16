"use client";

import { useState, type ReactNode } from "react";

import {
  ExternalLink,
  FileText,
  ClipboardList,
  ClipboardCheck,
  Rocket,
  CalendarDays,
  Clock3,
  UserRound,
  ChevronRight,
  Tag,
  GitBranch,
  type LucideIcon,
} from "lucide-react";

import Drawer from "@/components/ui/Drawer";
import StatusBadge from "@/components/ui/StatusBadge";

import {
  getMasterLabel,
  splitLines,
  isValidUrl,
} from "../helpers/release.helpers";

import type { ReleaseTicket } from "../types/release.types";

interface ReleaseDetailDrawerProps {
  open: boolean;
  ticket: ReleaseTicket | null;
  onClose: () => void;
}

interface DetailFieldProps {
  label: string;
  value?: ReactNode;
}

interface SummaryItemProps {
  label: string;
  value?: string;
  icon: LucideIcon;
}

interface DescriptionBoxProps {
  label: string;
  value?: string;
  variant?: "default" | "info";
}

type TabKey =
  | "information"
  | "custodian"
  | "review"
  | "release";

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

// ==========================================
// DETAIL FIELD
// ==========================================

function DetailField({
  label,
  value,
}: DetailFieldProps) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 text-xs font-medium text-slate-500">
        {label}
      </p>

      <div className="break-words whitespace-pre-wrap text-sm font-medium leading-relaxed text-slate-800">
        {value || "-"}
      </div>
    </div>
  );
}

// ==========================================
// SUMMARY ITEM
// ==========================================

function SummaryItem({
  label,
  value,
  icon: Icon,
}: SummaryItemProps) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500">
        <Icon size={17} strokeWidth={1.8} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-slate-500">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "-"}
        </p>
      </div>
    </div>
  );
}

// ==========================================
// DESCRIPTION BOX
// ==========================================

function DescriptionBox({
  label,
  value,
  variant = "default",
}: DescriptionBoxProps) {
  return (
    <div
      className={`
        rounded-lg border border-l-[3px] p-4
        ${variant === "info"
          ? "border-blue-100 border-l-blue-400 bg-blue-50/50"
          : "border-slate-100 border-l-slate-300 bg-slate-50"
        }
      `}
    >
      <p
        className={`
          mb-2 text-xs font-semibold
          ${variant === "info"
            ? "text-blue-800"
            : "text-slate-700"
          }
        `}
      >
        {label}
      </p>

      <p className="break-words whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
        {value || "-"}
      </p>
    </div>
  );
}

function renderStatus(status?: string) {
  return status ? (
    <StatusBadge status={status} />
  ) : (
    <span className="text-sm text-slate-400">
      -
    </span>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function ReleaseDetailDrawer({
  open,
  ticket,
  onClose,
}: ReleaseDetailDrawerProps) {
  const [activeTab, setActiveTab] =
    useState<TabKey>("information");

  if (!open || !ticket) return null;

  const reviews =
    ticket.digitechReviews ?? [];

  const handleClose = () => {
    setActiveTab("information");
    onClose();
  };

  const workflow = [
    {
      label: "Custodian",
      icon: ClipboardList,
      status: ticket.priority,
      color: "bg-red-50 text-[#C7091C]",
    },
    {
      label: "Digitech",
      icon: ClipboardCheck,
      status: ticket.reviewStatusDigitech,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Release",
      icon: Rocket,
      status: ticket.releaseStatus,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  const activeSection = tabs.find(
    (tab) => tab.key === activeTab,
  );

  const ActiveIcon =
    activeSection?.icon || FileText;

  return (
    <Drawer
      open={open}
      title="Detail Release Ticket"
      description={ticket.ticketId}
      width="max-w-3xl"
      onClose={handleClose}
      footer={
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">
              {ticket.ticketId}
            </span>

            {ticket.releaseStatus && (
              <StatusBadge
                status={ticket.releaseStatus}
              />
            )}
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* TICKET HEADER */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="h-1 bg-gradient-to-r from-[#900B12] via-[#C7091C] to-red-500" />

          <div className="bg-gradient-to-br from-white to-slate-50 p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-red-100 bg-red-50 px-2.5 py-1 text-xs font-bold text-[#C7091C]">
                {ticket.ticketId}
              </span>

              {ticket.releaseStatus && (
                <StatusBadge
                  status={ticket.releaseStatus}
                />
              )}

              {ticket.priority && (
                <StatusBadge
                  status={ticket.priority}
                />
              )}
            </div>

            <h2 className="text-xl font-bold leading-relaxed tracking-tight text-slate-900 sm:text-2xl">
              {ticket.title}
            </h2>

            {/* METADATA TAGS */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {[
                ticket.source,
                ticket.releaseType,
                ticket.module,
              ]
                .filter(Boolean)
                .map((value, index) => (
                  <span
                    key={`${value}-${index}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600"
                  >
                    <Tag size={12} />

                    {value}
                  </span>
                ))}
            </div>

            {ticket.ticketLink &&
              isValidUrl(ticket.ticketLink) && (
                <a
                  href={ticket.ticketLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#C7091C] hover:text-[#900B12]"
                >
                  Open Ticket

                  <ExternalLink size={14} />
                </a>
              )}

            {/* RELEASE SUMMARY */}
            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-3">
              <SummaryItem
                label="Release Date"
                value={ticket.releaseDate}
                icon={CalendarDays}
              />

              <SummaryItem
                label="Time (WITA)"
                value={ticket.releaseTime}
                icon={Clock3}
              />

              <SummaryItem
                label="Developer PIC"
                value={ticket.developerPic}
                icon={UserRound}
              />
            </div>
          </div>
        </section>

        {/* WORKFLOW STATUS */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-5 text-[15px] font-semibold text-slate-900">
            Workflow Status
          </h3>

          <div className="flex items-center justify-between gap-2">
            {workflow.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex min-w-0 flex-1 items-center"
                >
                  <div className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-full ${item.color}`}
                    >
                      <Icon
                        size={20}
                        strokeWidth={1.8}
                      />
                    </div>

                    <p className="text-xs font-semibold text-slate-700 sm:text-sm">
                      {item.label}
                    </p>

                    <div className="min-h-6">
                      {item.status ? (
                        <StatusBadge
                          status={item.status}
                        />
                      ) : (
                        <span className="text-xs text-slate-400">
                          -
                        </span>
                      )}
                    </div>
                  </div>

                  {index < workflow.length - 1 && (
                    <ChevronRight
                      size={18}
                      className="shrink-0 text-slate-300"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* DETAIL TABS */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto border-b border-slate-200 bg-slate-50/70 px-2">
            <div className="flex min-w-max items-center gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;

                const isActive =
                  activeTab === tab.key;

                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() =>
                      setActiveTab(tab.key)
                    }
                    aria-pressed={isActive}
                    className={`
                      relative flex items-center gap-2
                      border-b-2 px-3 py-4 text-xs
                      font-medium transition-all
                      sm:px-4 sm:text-sm
                      ${isActive
                        ? "border-[#C7091C] text-[#C7091C]"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                      }
                    `}
                  >
                    <Icon
                      size={16}
                      strokeWidth={1.8}
                    />

                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ACTIVE TAB CONTENT */}
          <div className="p-5 sm:p-6">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#C7091C]">
                <ActiveIcon
                  size={19}
                  strokeWidth={1.8}
                />
              </div>

              <h3 className="font-semibold text-slate-900">
                {activeTab === "information"
                  ? "Ticket Information"
                  : activeTab === "custodian"
                    ? "Custodian Request"
                    : activeTab === "review"
                      ? "Digitech Review"
                      : "Release Information"}
              </h3>
            </div>

            {/* TICKET INFORMATION */}
            {activeTab === "information" && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <DetailField
                    label="Ticket ID"
                    value={ticket.ticketId}
                  />

                  <DetailField
                    label="Source"
                    value={ticket.source}
                  />

                  <DetailField
                    label="Sprint"
                    value={ticket.sprint}
                  />

                  <DetailField
                    label="Module"
                    value={ticket.module}
                  />

                  <DetailField
                    label="Repository"
                    value={
                      ticket.repository ? (
                        <span className="inline-flex items-center gap-2">
                          <GitBranch
                            size={15}
                            className="text-slate-400"
                          />

                          {ticket.repository}
                        </span>
                      ) : (
                        "-"
                      )
                    }
                  />

                  <DetailField
                    label="Release Type"
                    value={ticket.releaseType}
                  />

                  <DetailField
                    label="Ticket Link"
                    value={
                      ticket.ticketLink &&
                        isValidUrl(
                          ticket.ticketLink,
                        ) ? (
                        <a
                          href={ticket.ticketLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 text-[#C7091C]"
                        >
                          Open Ticket

                          <ExternalLink
                            size={13}
                          />
                        </a>
                      ) : (
                        "-"
                      )
                    }
                  />
                </div>

                <DescriptionBox
                  label="Deskripsi Fitur"
                  value={ticket.featureDescription}
                />

                <DescriptionBox
                  label="Latar Belakang / Masalah yang Diselesaikan"
                  value={ticket.background}
                />
              </div>
            )}

            {/* CUSTODIAN REQUEST */}
            {activeTab === "custodian" && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <DetailField
                  label="Prioritas (Usulan Custodian)"
                  value={renderStatus(
                    ticket.priority,
                  )}
                />

                <DetailField
                  label="Request To (Minergo)"
                  value={ticket.requestTo}
                />

                <DetailField
                  label="Request Via"
                  value={ticket.requestVia}
                />
              </div>
            )}

            {/* MULTIPLE DIGITECH REVIEWS */}
            {activeTab === "review" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Review History
                  </h3>

                  <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                    {reviews.length} Reviews
                  </span>
                </div>

                {!reviews.length && (
                  <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                    Belum ada review Digitech.
                  </div>
                )}

                {reviews.map(
                  (review, index) => (
                    <section
                      key={review.clientId}
                      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5"
                    >
                      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                        <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <ClipboardCheck
                            size={17}
                            className="text-[#C7091C]"
                          />

                          Review {index + 1}
                        </h4>

                        {renderStatus(
                          getMasterLabel(
                            "Digitech Review Statuses",
                            review.reviewStatusId,
                          ),
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <DetailField
                          label="Tanggal Review Digitech"
                          value={review.reviewDate}
                        />

                        <DetailField
                          label="Reviewer Digitech"
                          value={getMasterLabel(
                            "Digitech Reviewers",
                            review.reviewerId,
                          )}
                        />
                      </div>

                      <DescriptionBox
                        label="Catatan / Feedback Digitech"
                        value={review.feedback}
                        variant="info"
                      />
                    </section>
                  ),
                )}
              </div>
            )}

            {/* RELEASE INFORMATION */}
            {activeTab === "release" && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <DetailField
                    label="Developer PIC"
                    value={ticket.developerPic}
                  />

                  <DetailField
                    label="Released By"
                    value={ticket.releasedBy}
                  />

                  <DetailField
                    label="Release Date"
                    value={ticket.releaseDate}
                  />

                  <DetailField
                    label="Release Time (WITA)"
                    value={ticket.releaseTime}
                  />

                  <DetailField
                    label="QA Status"
                    value={renderStatus(
                      ticket.qaStatus,
                    )}
                  />

                  <DetailField
                    label="Release Status"
                    value={renderStatus(
                      ticket.releaseStatus,
                    )}
                  />
                </div>

                {/* REPOSITORY DETAILS */}
                {(ticket.repositories ?? []).map(
                  (repository) => {
                    const tags = splitLines(
                      repository.tags,
                    );

                    const mergeRequests =
                      splitLines(
                        repository.mergeRequests,
                      ).filter(isValidUrl);

                    return (
                      <div
                        key={repository.repositoryId}
                        className="rounded-xl border border-slate-200 bg-white"
                      >
                        <div className="flex items-center gap-2 rounded-t-xl border-b border-slate-200 bg-slate-50 px-4 py-3">
                          <GitBranch
                            size={16}
                            className="text-[#C7091C]"
                          />

                          <h3 className="text-sm font-semibold text-slate-800">
                            {getMasterLabel(
                              "Repositories",
                              repository.repositoryId,
                            )}
                          </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-5 p-4 sm:grid-cols-2">
                          <DetailField
                            label="Version / Tag"
                            value={
                              tags.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5">
                                  {tags.map(
                                    (tag) => (
                                      <span
                                        key={tag}
                                        className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs"
                                      >
                                        {tag}
                                      </span>
                                    ),
                                  )}
                                </div>
                              ) : (
                                "-"
                              )
                            }
                          />

                          <DetailField
                            label="Repository Release Status"
                            value={renderStatus(
                              repository.releaseStatus,
                            )}
                          />

                          <DetailField
                            label="MR Release Link"
                            value={
                              mergeRequests.length > 0 ? (
                                <div className="flex flex-col gap-2">
                                  {mergeRequests.map(
                                    (url, index) => (
                                      <a
                                        key={url}
                                        href={url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 text-sm font-medium text-[#C7091C]"
                                      >
                                        Open Merge Request{" "}
                                        {index + 1}

                                        <ExternalLink
                                          size={13}
                                        />
                                      </a>
                                    ),
                                  )}
                                </div>
                              ) : (
                                "-"
                              )
                            }
                          />

                          <DetailField
                            label="Repository Remarks"
                            value={repository.remarks}
                          />
                        </div>
                      </div>
                    );
                  },
                )}

                <DescriptionBox
                  label="Impact"
                  value={ticket.impact}
                />

                <DescriptionBox
                  label="Remarks"
                  value={ticket.remarks}
                />
              </div>
            )}
          </div>

          {/* LAST UPDATED */}
          <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-400">
            <Clock3 size={14} />

            <span>
              Last Updated:{" "}
              {ticket.lastUpdated || "-"}
            </span>
          </div>
        </section>
      </div>
    </Drawer>
  );
}