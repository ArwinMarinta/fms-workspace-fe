import type {
  ReleaseMasterOption,
  ReleasePageSize,
} from "../types/release.types";

export const RELEASE_PAGE_SIZES: ReleasePageSize[] = [
  25,
  50,
  75,
  100,
];

export const RELEASE_MASTER_DATA: Record<
  string,
  ReleaseMasterOption[]
> = {
  Sources: [
    { id: 1, label: "FMS" },
    { id: 2, label: "OBU" },
    { id: 3, label: "UASSIST" },
    { id: 4, label: "DASHBOARD CM" },
    { id: 5, label: "VSS" },
    { id: 5, label: "TRACCAR" }
  ],

  Repositories: [
    { id: 1, label: "API-IDRC" },
    { id: 2, label: "WS-IDRC" },
    { id: 3, label: "WEB-IDRC" },
    { id: 4, label: "MOBILE" },
    { id: 5, label: "OBU" },
    { id: 6, label: "WS-EV-LISTENER" },
    { id: 7, label: "FAMOUS-CM" },
    { id: 8, label: "GO-HOWEN" },
  ],

  "Release Types": [
    { id: 1, label: "New Feature" },
    { id: 2, label: "Enhancement" },
    { id: 3, label: "Bug" },
    { id: 4, label: "Hotfix" },
    { id: 5, label: "TBD" },
    { id: 6, label: "Security" },
    { id: 7, label: "Configuration" },
    { id: 8, label: "Request Custodian" },
    { id: 9, label: "Request Digitech" },
    { id: 10, label: "Request Mitra Hauling" },
  ],

  Modules: [
    { id: 1, label: "ENV / Security" },
    { id: 2, label: "Daily Attendance" },
    { id: 3, label: "Alarm" },
    { id: 4, label: "P2H" },
    { id: 5, label: "FTW" },
    { id: 6, label: "Worker" },
  ],

  "QA Statuses": [
    { id: 1, label: "PASSED" },
    { id: 2, label: "FAILED" },
    { id: 3, label: "PENDING" },
    { id: 4, label: "REOPENED" },
    { id: 5, label: "N/A" },
  ],

  "Release Statuses": [
    { id: 1, label: "DONE" },
    { id: 2, label: "ROLLBACK" },
    { id: 3, label: "DISABLED" },
    { id: 4, label: "IN PROGRESS" },
    { id: 5, label: "REOPENED" },
    { id: 6, label: "SCHEDULED" },
    { id: 7, label: "FAILED" },
    { id: 8, label: "CANCELLED" },
  ],

  "Team Members": [
    { id: 1, label: "Renaka" },
    { id: 2, label: "Indro" },
    { id: 3, label: "Mitra" },
    { id: 4, label: "Danan" },
    { id: 5, label: "Fadqur" },
    { id: 6, label: "Dudi" },
    { id: 7, label: "Ferry" },
    { id: 8, label: "Arwin" },
    { id: 9, label: "Chulis" },
    { id: 10, label: "Irvanda" },
  ],

  "Incident Statuses": [
    { id: 1, label: "OPEN" },
    { id: 2, label: "IN PROGRESS" },
    { id: 3, label: "MITIGATED" },
    { id: 4, label: "RESOLVED" },
    { id: 5, label: "CLOSED" },
  ],

  Sprints: [
    { id: 25, label: "Sprint 25" },
  ],

  Priorities: [
    { id: 1, label: "CRITICAL" },
    { id: 2, label: "HIGH" },
    { id: 3, label: "MEDIUM" },
    { id: 4, label: "LOW" },
  ],

  // Temporary master data
  "Request Channels": [
    { id: 1, label: "Weekly Digitech - Online" },
    { id: 2, label: "Weekly Digitech - Offline" },

    { id: 3, label: "Weekly Custodian - Online" },
    { id: 4, label: "Weekly Custodian - Offline" },

    { id: 5, label: "Weekly UASSIST Progress - Online" },
    { id: 6, label: "Weekly UASSIST Progress - Offline" },

    { id: 7, label: "Ad Hoc Meeting - Online" },
    { id: 8, label: "Ad Hoc Meeting - Offline" },

    { id: 9, label: "WhatsApp" },
    { id: 10, label: "Email" },
    { id: 11, label: "Direct Request" },
    { id: 12, label: "Other" },
  ],

  "Digitech Reviewers": [
    { id: 1, label: "Ari Barkah" },
    { id: 2, label: "Dirta" },
    { id: 3, label: "Tijani" },
  ],

  "Digitech Review Statuses": [
    { id: 1, label: "PENDING REVIEW" },
    { id: 2, label: "APPROVED" },
    { id: 3, label: "IN REVIEW" },
    { id: 4, label: "FEEDBACK PROVIDED" },
    { id: 5, label: "REVISION REQUIRED" },
    { id: 6, label: "REJECTED" },
  ],
};

// Convert master data ke format dropdown UI lama
export const releaseMasterOptions: Record<
  string,
  string[]
> = Object.fromEntries(
  Object.entries(RELEASE_MASTER_DATA).map(
    ([category, options]) => [
      category,
      options.map((option) => option.label),
    ],
  ),
);

// Compatibility dengan master data sebelumnya
export const defaultMasterData = releaseMasterOptions;