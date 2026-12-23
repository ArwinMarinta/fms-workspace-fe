import { PaginationParams } from "@/types/api.types";

export interface CreateQuickAccessPayload {
  category_id: number;
  name: string;
  url: string;
  description: string;
  icon: string;
  sort_order: number;
  is_favorite: boolean;
  is_active: boolean;
}

export type UpdateQuickAccessPayload =
  CreateQuickAccessPayload;

export interface QuickAccess
  extends CreateQuickAccessPayload {
  id: string;
  created_by_id: string;
  created_at: string;
  updated_at: string;
}

export interface QuickAccessListParams extends PaginationParams {
  search?: string;
  category_id?: number;
  is_favorite?: boolean;
  is_active?: boolean;
}

export interface QuickAccessListResponse {
  success: boolean;
  message: string;
  data: {
    items: QuickAccess[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      total_pages: number;
    };
  };
}

export interface QuickAccessDetailResponse {
  success: boolean;
  message: string;
  data: QuickAccess;
}

export interface QuickAccessFavoritePayload {
  is_favorite: boolean;
}

export interface QuickAccessListProps {
  items: QuickAccess[];
}

export interface QuickAccessCardProps {
  item: QuickAccess;
}

export interface QuickAccessActionsProps {
  item?: QuickAccess;
}

export interface QuickAccessDrawerProps {
  open: boolean;
  item?: QuickAccess;
  isLoading: boolean;
  onClose: () => void;
  onSave: (
    payload: CreateQuickAccessPayload,
  ) => Promise<void>;
}

export interface QuickAccessFilterProps {
  search?: string;
  favorite?: string;
  status?: string;
  limit: number;
}