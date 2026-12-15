import type { ReleaseTicket } from "@/types/release";
import type { WeeklyStorage } from "@/constants/storageData";

export const dashboardColors = [
  "#C7091C",
  "#2563EB",
  "#059669",
  "#D97706",
  "#7C3AED",
  "#64748B",
  "#0891B2",
];

export const releaseStatusColors: Record<string, string> = {
  DONE: "#16A34A",
  "IN PROGRESS": "#D97706",
  SCHEDULED: "#2563EB",
  FAILED: "#DC2626",
  ROLLBACK: "#9333EA",
  DISABLED: "#64748B",
  REOPENED: "#EA580C",
  CANCELLED: "#9CA3AF",
};

export function normalizeReleaseDate(value: string) {
  if (!value) return "";

  if (/^\d{2}-\d{2}-\d{4}$/.test(value)) {
    const [day, month, year] = value.split("-");

    return `${year}-${month}-${day}`;
  }

  return value;
}

export function sortReleaseTickets(tickets: ReleaseTicket[]) {
  return [...tickets].sort((a, b) => {
    const dateA = normalizeReleaseDate(a.releaseDate);
    const dateB = normalizeReleaseDate(b.releaseDate);

    return (
      dateB.localeCompare(dateA) ||
      (b.releaseTime || "").localeCompare(a.releaseTime || "")
    );
  });
}

export function sortStorageReports(reports: WeeklyStorage[]) {
  return [...reports].sort(
    (a, b) =>
      a.year * 100 + a.week - (b.year * 100 + b.week)
  );
}

export function getReleaseStatistics(tickets: ReleaseTicket[]) {
  const total = tickets.length;

  const done = tickets.filter(
    (item) => item.releaseStatus === "DONE"
  ).length;

  const inProgress = tickets.filter(
    (item) => item.releaseStatus === "IN PROGRESS"
  ).length;

  const scheduled = tickets.filter(
    (item) => item.releaseStatus === "SCHEDULED"
  ).length;

  const failed = tickets.filter(
    (item) => item.releaseStatus === "FAILED"
  ).length;

  return {
    total,
    done,
    inProgress,
    scheduled,
    failed,
    successRate: total ? (done / total) * 100 : 0,
  };
}

export function getReleaseActivity(tickets: ReleaseTicket[]) {
  const grouped: Record<
    string,
    {
      date: string;
      done: number;
      inProgress: number;
      others: number;
    }
  > = {};

  tickets.forEach((ticket) => {
    const date = normalizeReleaseDate(ticket.releaseDate);

    if (!date) return;

    if (!grouped[date]) {
      grouped[date] = {
        date,
        done: 0,
        inProgress: 0,
        others: 0,
      };
    }

    if (ticket.releaseStatus === "DONE") {
      grouped[date].done += 1;
    } else if (ticket.releaseStatus === "IN PROGRESS") {
      grouped[date].inProgress += 1;
    } else {
      grouped[date].others += 1;
    }
  });

  return Object.values(grouped).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}

export function getReleaseStatusDistribution(
  tickets: ReleaseTicket[]
) {
  const grouped: Record<string, number> = {};

  tickets.forEach((ticket) => {
    const status = ticket.releaseStatus || "UNKNOWN";

    grouped[status] = (grouped[status] || 0) + 1;
  });

  return Object.entries(grouped).map(([name, value]) => ({
    name,
    value,
    color: releaseStatusColors[name] || "#94A3B8",
  }));
}