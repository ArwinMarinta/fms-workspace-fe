import type { ReleaseTicket } from "@/app/release-monitoring/types/release.types";

import type {
  ReleaseStatistics,
  DashboardWeeklyStorageApi,
  DashboardWeeklyStorage,
  DashboardQuickAccess,
} from "../types/dashboard.types";

// ==========================================
// RELEASE STATISTICS
// ==========================================

export function getReleaseStatistics(
  tickets: ReleaseTicket[],
): ReleaseStatistics {
  const total = tickets.length;

  const countByStatus = (status: string) =>
    tickets.filter(
      (ticket) =>
        ticket.releaseStatus
          ?.trim()
          .toUpperCase() === status,
    ).length;

  const done = countByStatus("DONE");

  const inProgress = countByStatus(
    "IN PROGRESS",
  );

  const scheduled = countByStatus(
    "SCHEDULED",
  );

  const failed = countByStatus("FAILED");

  const rollback = countByStatus(
    "ROLLBACK",
  );

  const disabled = countByStatus(
    "DISABLED",
  );

  const reopened = countByStatus(
    "REOPENED",
  );

  const cancelled = countByStatus(
    "CANCELLED",
  );

  const successRate =
    total > 0
      ? (done / total) * 100
      : 0;

  return {
    total,
    done,
    inProgress,
    scheduled,
    failed,
    rollback,
    disabled,
    reopened,
    cancelled,
    successRate,
  };
}

// ==========================================
// SORT STORAGE REPORTS
// ==========================================

export function sortStorageReports<
  T extends {
    year: number;
    week: number;
  },
>(reports: T[]): T[] {
  return [...reports].sort(
    (a, b) =>
      a.year * 100 +
      a.week -
      (b.year * 100 + b.week),
  );
}

// ==========================================
// MAP WEEKLY STORAGE
// ==========================================

export function mapWeeklyStorage(
  report: DashboardWeeklyStorageApi,
): DashboardWeeklyStorage {
  return {
    id: report.id,

    weekId: String(report.week_id),

    year: Math.floor(
      report.week_id / 100,
    ),

    week: report.week_id % 100,

    remarks: report.notes ?? "",

    items: (report.items ?? []).map(
      (item) => ({
        storageId: String(
          item.storage_id,
        ),

        total: item.total_gb,

        used: item.used_gb,

        remarks: item.remarks ?? "",
      }),
    ),
  };
}

// ==========================================
// VALIDATE QUICK ACCESS URL
// ==========================================

export function isValidQuickAccessUrl(
  value: string,
): boolean {
  try {
    const url = new URL(value);

    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
}

// ==========================================
// SORT QUICK ACCESS
// ==========================================

export function sortQuickAccesses(
  items: DashboardQuickAccess[],
): DashboardQuickAccess[] {
  return items
    .filter(
      (item) =>
        item.is_active &&
        isValidQuickAccessUrl(item.url),
    )
    .sort((a, b) => {
      // Favorite first
      const favoriteOrder =
        Number(b.is_favorite) -
        Number(a.is_favorite);

      if (favoriteOrder !== 0) {
        return favoriteOrder;
      }

      // Sort order
      const order =
        a.sort_order - b.sort_order;

      if (order !== 0) {
        return order;
      }

      // Alphabetical fallback
      return a.name.localeCompare(b.name);
    });
}