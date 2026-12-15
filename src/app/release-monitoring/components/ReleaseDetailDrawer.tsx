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

import type { ReleaseTicket } from "@/types/release";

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

// Reusable Detail Field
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

// Reusable Summary Item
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

// Reusable Description Box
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

export default function ReleaseDetailDrawer({
  open,
  ticket,
  onClose,
}: ReleaseDetailDrawerProps) {
  const [activeTab, setActiveTab] =
    useState<TabKey>("information");

  if (!open || !ticket) return null;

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
    (tab) => tab.key === activeTab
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
              <StatusBadge status={ticket.releaseStatus} />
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
        {/* Ticket Header */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="h-1 bg-gradient-to-r from-[#900B12] via-[#C7091C] to-red-500" />

          <div className="bg-gradient-to-br from-white to-slate-50 p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-red-100 bg-red-50 px-2.5 py-1 text-xs font-bold text-[#C7091C]">
                {ticket.ticketId}
              </span>

              {ticket.releaseStatus && (
                <StatusBadge status={ticket.releaseStatus} />
              )}

              {ticket.priority && (
                <StatusBadge status={ticket.priority} />
              )}
            </div>

            <h2 className="text-xl font-bold leading-relaxed tracking-tight text-slate-900 sm:text-2xl">
              {ticket.title}
            </h2>

            {/* Metadata Tags */}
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

            {ticket.ticketLink && (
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

            {/* Release Summary */}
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

        {/* Workflow Status */}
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

        {/* Detail Tabs */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {/* Tab Navigation */}
          <div className="overflow-x-auto border-b border-slate-200 bg-slate-50/70 px-2">
            <div className="flex min-w-max items-center gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;

                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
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

          {/* Active Tab Content */}
          <div className="p-5 sm:p-6">
            {/* Section Header */}
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#C7091C]">
                <ActiveIcon
                  size={19}
                  strokeWidth={1.8}
                />
              </div>

              <div>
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
            </div>

            {/* Ticket Information */}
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
                      ticket.ticketLink ? (
                        <a
                          href={ticket.ticketLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 text-[#C7091C]"
                        >
                          Open Ticket
                          <ExternalLink size={13} />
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

            {/* Custodian Request */}
            {activeTab === "custodian" && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <DetailField
                  label="Prioritas (Usulan Custodian)"
                  value={renderStatus(ticket.priority)}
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

            {/* Digitech Review */}
            {activeTab === "review" && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <DetailField
                    label="Tanggal Review Digitech"
                    value={ticket.reviewDate}
                  />

                  <DetailField
                    label="Reviewer Digitech"
                    value={ticket.reviewerDigitech}
                  />

                  <DetailField
                    label="Status Review Digitech"
                    value={renderStatus(
                      ticket.reviewStatusDigitech
                    )}
                  />
                </div>

                <DescriptionBox
                  label="Catatan / Feedback Digitech"
                  value={ticket.feedbackDigitech}
                  variant="info"
                />
              </div>
            )}

            {/* Release Information */}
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
                    value={renderStatus(ticket.qaStatus)}
                  />

                  <DetailField
                    label="Release Status"
                    value={renderStatus(
                      ticket.releaseStatus
                    )}
                  />

                  <DetailField
                    label="Version / Tag"
                    value={
                      ticket.version ? (
                        <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs">
                          {ticket.version}
                        </span>
                      ) : (
                        "-"
                      )
                    }
                  />

                  <DetailField
                    label="MR Release Link"
                    value={
                      ticket.mrLink ? (
                        <a
                          href={ticket.mrLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-medium text-[#C7091C]"
                        >
                          Open Merge Request

                          <ExternalLink size={13} />
                        </a>
                      ) : (
                        "-"
                      )
                    }
                  />
                </div>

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

          {/* Last Updated */}
          <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-400">
            <Clock3 size={14} />

            <span>
              Last Updated: {ticket.lastUpdated || "-"}
            </span>
          </div>
        </section>
      </div>
    </Drawer>
  );
}