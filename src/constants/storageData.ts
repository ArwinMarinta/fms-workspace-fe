import type { MasterStorage } from "@/types/masterData";

// Master Data Storage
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

// Storage Detail
export interface StorageItem {
  storageId: string;
  total: number;
  used: number;
}

// Weekly Storage Header
export interface WeeklyStorage {
  id: string;
  year: number;
  week: number;
  remarks: string;
  items: StorageItem[];
}

// Dummy Used Capacity per Week
const weeklyUsed = [
  // W47
  [82.8, 518.5, 571.3, 10752, 1916.9, 5324.8],

  // W48
  [81, 502, 596, 11264, 1945.6, 7372.8],

  // W49
  [84, 491, 619, 11264, 1945.6, 8192],

  // W50
  [80, 477, 633, 11264, 1945.6, 9420.8],
];

// Dummy Total Capacity per Week
const weeklyTotal = [
  // W47
  [828, 894, 828, 14336, 2662.4, 8192],

  // W48
  [828, 894, 828, 14336, 2662.4, 14336],

  // W49
  [828, 894, 828, 14336, 2662.4, 14336],

  // W50
  [828, 894, 828, 14336, 2662.4, 14336],
];

// Dummy Weekly Storage Monitoring
export const dummyWeeklyStorages: WeeklyStorage[] = [
  47,
  48,
  49,
  50,
].map((week, index) => ({
  id: `2026-${week}`,
  year: 2026,
  week,
  remarks: "",
  items: masterStorages.map((storage, itemIndex) => ({
    storageId: storage.id,
    total: weeklyTotal[index][itemIndex],
    used: weeklyUsed[index][itemIndex],
  })),
}));

export interface StorageItem {
  storageId: string;
  total: number;
  used: number;
  remarks?: string;
}

export interface WeeklyStorage {
  id: string;

  weekId?: string;
  year: number;
  week: number;

  startDate?: string;
  endDate?: string;

  remarks: string;
  items: StorageItem[];
}