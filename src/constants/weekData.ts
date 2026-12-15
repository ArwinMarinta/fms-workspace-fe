import type { MasterWeek } from "@/types/masterData";

import {
  getWeekRange,
  getTotalWeeks,
  formatWeek,
} from "@/helpers/week";


export const generateMasterWeeks = (
  year: number
): MasterWeek[] => {
  return Array.from(
    { length: getTotalWeeks(year) },
    (_, index) => {
      const week = index + 1;

      const { startDate, endDate } = getWeekRange(
        year,
        week
      );

      return {
        id: `${year}-${week}`,
        year,
        week,
        name: formatWeek(week),
        startDate,
        endDate,
        isActive: true,
      };
    }
  );
};

export const dummyMasterWeeks =
  generateMasterWeeks(2026);