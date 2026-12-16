import type {
  WeeklyStorage,
  StorageItem,
} from "../../weekly-storage/types/weekly-storage.types";

export const formatCapacity = (
  value: number,
): string => {
  if (value >= 1024) {
    return `${(value / 1024).toFixed(2)} TB`;
  }

  return `${value.toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })} GB`;
};

export const getUsage = (
  item: StorageItem,
): number => {
  return (
    item.usagePercentage ??
    (item.total > 0
      ? (item.used / item.total) * 100
      : 0)
  );
};

export const getAvailable = (
  item: StorageItem,
): number => {
  return item.available ?? item.total - item.used;
};

export const getWeekLabel = (
  report: WeeklyStorage,
): string => {
  return `W${String(report.week).padStart(2, "0")} ${report.year}`;
};

export const getWeekKey = (
  report: WeeklyStorage,
): string => {
  return `w${report.year * 100 + report.week}`;
};

export const getStorageStatistics = (
  items: StorageItem[],
) => {
  const total = items.reduce(
    (sum, item) => sum + item.total,
    0,
  );

  const used = items.reduce(
    (sum, item) => sum + item.used,
    0,
  );

  const available = items.reduce(
    (sum, item) => sum + getAvailable(item),
    0,
  );

  const averageUsage = items.length
    ? items.reduce(
      (sum, item) => sum + getUsage(item),
      0,
    ) / items.length
    : 0;

  const overallUsage =
    total > 0 ? (used / total) * 100 : 0;

  return {
    total,
    used,
    available,
    averageUsage,
    overallUsage,
  };
};