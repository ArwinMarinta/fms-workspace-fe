// ==========================================
// API REQUEST
// ==========================================

export interface WeeklyStorageItemPayload {
  storage_id: number;
  total_gb: number;
  used_gb: number;
  available_gb: number;
  remarks: string;
}

export interface CreateWeeklyStoragePayload {
  week_id: number;
  notes: string;
  items: WeeklyStorageItemPayload[];
}

export type UpdateWeeklyStoragePayload =
  CreateWeeklyStoragePayload;

// ==========================================
// API RESPONSE
// ==========================================

export interface WeeklyStorageApiItem
  extends WeeklyStorageItemPayload {
  id: string;
  weekly_storage_id: string;
  created_at: string;
  updated_at: string;

  usage_percentage: number;

  previous_week_id: number | null;
  previous_total_gb: number | null;
  previous_used_gb: number | null;

  used_growth_gb: number | null;
  used_growth_percentage: number | null;
  capacity_growth_gb: number | null;
}

export interface WeeklyStorageApi {
  id: string;
  week_id: number;
  notes: string;
  created_by_id: string;
  created_at: string;
  updated_at: string;
  items: WeeklyStorageApiItem[];
}

export interface WeeklyStorageListParams {
  page?: number;
  limit?: number;
}

export interface WeeklyStoragePagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface WeeklyStorageListResponse {
  success: boolean;
  message: string;
  data: {
    items: WeeklyStorageApi[];
    pagination: WeeklyStoragePagination;
  };
}

export interface WeeklyStorageDetailResponse {
  success: boolean;
  message: string;
  data: WeeklyStorageApi;
}

// ==========================================
// FRONTEND MODEL
// ==========================================

export interface StorageItem {
  id?: string;

  storageId: string;
  total: number;
  used: number;
  available?: number;
  remarks?: string;

  usagePercentage?: number;

  previousWeekId?: number | null;
  previousTotal?: number | null;
  previousUsed?: number | null;

  usedGrowthGb?: number | null;
  usedGrowthPercentage?: number | null;
  capacityGrowthGb?: number | null;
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

export interface MasterStorage {
  id: string;
  name: string;
  volume: string;
  warning: number;
  critical: number;
  description: string;
  isActive: boolean;
}

export interface MasterWeek {
  id: string;
  year: number;
  week: number;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

// STORAGE COMPARISON CHART PROPS
export interface StorageComparisonChartProps {
  reports: WeeklyStorage[];
}

// STORAGE COMPARISON CHART DATA
export interface StorageComparisonChartData {
  name: string;
  capacity: string;
  totalCapacity: number | null;

  [key: string]: string | number | null;
}

// CUSTOM X AXIS TICK
export interface StorageComparisonTickProps {
  x?: string | number;
  y?: string | number;
  payload?: {
    value: string | number;
  };
}