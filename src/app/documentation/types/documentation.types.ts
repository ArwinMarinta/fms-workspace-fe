import type { ApiResponse, PaginatedResponse, PaginationParams } from "@/types/api.types";

// Documentation Model
export interface Documentation {
  id: string;
  category_id: number;
  source_id: number;
  title: string;
  document_url: string;
  description: string;
  tags: string[];
  is_favorite: boolean;
  is_active: boolean;
  created_by_id: string;
  created_at: string;
  updated_at: string;
}

// Request Payload
export interface CreateDocumentationPayload {
  category_id: number;
  source_id: number;
  title: string;
  document_url: string;
  description: string;
  tags: string[];
  is_favorite: boolean;
  is_active: boolean;
}

export type UpdateDocumentationPayload = CreateDocumentationPayload;

export interface UpdateDocumentationFavoritePayload {
  is_favorite: boolean;
}

// Action Result
export interface DocumentationActionResult {
  success: boolean;
  message: string;
}

// API Response
export type DocumentationListResponse = ApiResponse<PaginatedResponse<Documentation>>;

export type DocumentationDetailResponse = ApiResponse<Documentation>;

// Query Params
export interface DocumentationListParams extends PaginationParams {
  search?: string;
  category_id?: number;
  source_id?: number;
  is_favorite?: boolean;
  is_active?: boolean;
}

// Component Props
export interface DocumentationCardProps {
  document: Documentation;
}

export interface DocumentationListProps {
  documents: Documentation[];
}

export interface DocumentationFilterProps {
  search?: string;
  favorite?: string;
  status?: string;
  limit: number;
}