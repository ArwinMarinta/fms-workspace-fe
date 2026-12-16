import type { ReleaseTicket } from "@/app/release-monitoring/types/release.types";

import type { MasterStorage } from "@/types/masterData";

// ==========================================
// PAGINATION
// ==========================================

export interface DashboardPagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface DashboardListResponse<T> {
  success: boolean;
  message: string;

  data: {
    items: T[];
    pagination: DashboardPagination;
  };
}

// ==========================================
// WEEKLY STORAGE API
// ==========================================

export interface DashboardStorageItemApi {
  id: string;
  weekly_storage_id: string;
  storage_id: number;

  total_gb: number;
  used_gb: number;
  available_gb: number;

  remarks: string;

  usage_percentage: number;

  previous_week_id: number | null;
  previous_total_gb: number | null;
  previous_used_gb: number | null;

  used_growth_gb: number | null;
  used_growth_percentage: number | null;
  capacity_growth_gb: number | null;

  created_at: string;
  updated_at: string;
}

export interface DashboardWeeklyStorageApi {
  id: string;

  week_id: number;
  notes: string;

  created_by_id: string;
  created_at: string;
  updated_at: string;

  items: DashboardStorageItemApi[];
}

export type DashboardWeeklyStorageResponse =
  DashboardListResponse<DashboardWeeklyStorageApi>;

// ==========================================
// FRONTEND STORAGE MODEL
// ==========================================

export interface DashboardStorageItem {
  storageId: string;

  total: number;
  used: number;

  remarks?: string;
}

export interface DashboardWeeklyStorage {
  id: string;

  weekId?: string;

  year: number;
  week: number;

  startDate?: string;
  endDate?: string;

  remarks: string;

  items: DashboardStorageItem[];
}

// ==========================================
// RELEASE STATISTICS
// ==========================================

export interface ReleaseStatistics {
  total: number;

  done: number;
  inProgress: number;
  scheduled: number;

  failed: number;
  rollback: number;
  disabled: number;
  reopened: number;
  cancelled: number;

  successRate: number;
}

// ==========================================
// QUICK ACCESS
// ==========================================

export interface DashboardQuickAccess {
  id: string;

  category_id: number;

  name: string;
  url: string;
  description: string;
  icon: string;

  sort_order: number;

  is_favorite: boolean;
  is_active: boolean;
}

export type DashboardQuickAccessResponse =
  DashboardListResponse<DashboardQuickAccess>;

export interface QuickAccessProps {
  items: DashboardQuickAccess[];
}

// ==========================================
// DASHBOARD DATA
// ==========================================

export interface DashboardData {
  tickets: ReleaseTicket[];

  reports: DashboardWeeklyStorage[];

  storages: MasterStorage[];

  quickAccesses: DashboardQuickAccess[];
}

export type DashboardContentProps =
  DashboardData;


// ==========================================
// STORAGE TREND CHART
// ==========================================

export type StorageTrendChartMode =
  | "usage"
  | "used"
  | "capacity";

export interface StorageTrendChartProps {
  reports: DashboardWeeklyStorage[];
  storages: MasterStorage[];
}

export interface StorageTrendChartData {
  storageId: string;
  storageName: string;
  capacity: number;

  [key: string]: string | number | null;
}