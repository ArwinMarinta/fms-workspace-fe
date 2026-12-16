import type {
  MasterStorage,
  MasterWeek,
} from "../types/weekly-storage.types";

export const masterStorages: MasterStorage[] = [
  {
    id: "1",
    name: "App Traccar",
    volume: "/app",
    warning: 80,
    critical: 90,
    description: "",
    isActive: true,
  },
  {
    id: "2",
    name: "DB Traccar",
    volume: "/var/lib/mysql",
    warning: 80,
    critical: 90,
    description: "",
    isActive: true,
  },
  {
    id: "3",
    name: "App FAMOUS",
    volume: "/home",
    warning: 80,
    critical: 90,
    description: "",
    isActive: true,
  },
  {
    id: "4",
    name: "Data Warehouse",
    volume: "/home",
    warning: 80,
    critical: 90,
    description: "",
    isActive: true,
  },
  {
    id: "5",
    name: "DB FAMOUS",
    volume: "/var/lib/mysql",
    warning: 80,
    critical: 90,
    description: "",
    isActive: true,
  },
  {
    id: "6",
    name: "VSS",
    volume: "Disk E:",
    warning: 80,
    critical: 90,
    description: "",
    isActive: true,
  },
];

export const generateMasterWeeks = (
  year: number,
): MasterWeek[] => {
  const weeks: MasterWeek[] = [];

  const january4 = new Date(Date.UTC(year, 0, 4));

  const day = january4.getUTCDay() || 7;

  const monday = new Date(january4);

  monday.setUTCDate(
    january4.getUTCDate() - day + 1,
  );

  let week = 1;

  while (true) {
    const startDate = new Date(monday);

    startDate.setUTCDate(
      monday.getUTCDate() + (week - 1) * 7,
    );

    const thursday = new Date(startDate);

    thursday.setUTCDate(
      startDate.getUTCDate() + 3,
    );

    if (thursday.getUTCFullYear() !== year) {
      break;
    }

    const endDate = new Date(startDate);

    endDate.setUTCDate(
      startDate.getUTCDate() + 6,
    );

    weeks.push({
      id: String(year * 100 + week),
      year,
      week,
      name: `W${String(week).padStart(2, "0")}`,
      startDate: startDate.toISOString().slice(0, 10),
      endDate: endDate.toISOString().slice(0, 10),
      isActive: true,
    });

    week++;
  }

  return weeks;
};