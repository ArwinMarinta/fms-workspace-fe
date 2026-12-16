import type {
  WeeklyStorage,
  WeeklyStorageApi,
  CreateWeeklyStoragePayload,
} from "../types/weekly-storage.types";

export const getWeekId = (
  year: number,
  week: number,
): number => {
  return year * 100 + week;
};

export const parseWeekId = (weekId: number) => {
  return {
    year: Math.floor(weekId / 100),
    week: weekId % 100,
  };
};

// Convert API response to frontend model
export const mapWeeklyStorage = (
  data: WeeklyStorageApi,
): WeeklyStorage => {
  const { year, week } = parseWeekId(data.week_id);

  return {
    id: data.id,

    year,
    week,

    remarks: data.notes,

    items: data.items.map((item) => ({
      id: item.id,

      storageId: String(item.storage_id),

      total: item.total_gb,
      used: item.used_gb,
      available: item.available_gb,

      remarks: item.remarks,

      usagePercentage: item.usage_percentage,

      previousWeekId: item.previous_week_id,
      previousTotal: item.previous_total_gb,
      previousUsed: item.previous_used_gb,

      usedGrowthGb: item.used_growth_gb,
      usedGrowthPercentage: item.used_growth_percentage,
      capacityGrowthGb: item.capacity_growth_gb,
    })),
  };
};

// Convert frontend form to API request
export const mapWeeklyStoragePayload = (
  report: WeeklyStorage,
): CreateWeeklyStoragePayload => {
  return {
    week_id: getWeekId(report.year, report.week),

    notes: report.remarks.trim(),

    items: report.items.map((item) => {
      const total = item.total;
      const used = item.used;

      if (
        !Number.isFinite(total) ||
        !Number.isFinite(used) ||
        total <= 0 ||
        used < 0 ||
        used > total
      ) {
        throw new Error(
          `Invalid capacity for storage ${item.storageId}.`,
        );
      }

      return {
        storage_id: Number(item.storageId),

        total_gb: total,
        used_gb: used,

        available_gb: Number(
          (total - used).toFixed(6),
        ),

        remarks: item.remarks?.trim() ?? "",
      };
    }),
  };
};