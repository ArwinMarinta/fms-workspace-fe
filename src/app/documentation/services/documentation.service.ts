import "server-only";

import { api } from "@/libs/axios";

import type {
  DocumentationListParams,
  DocumentationListResponse,
  DocumentationDetailResponse,
  CreateDocumentationPayload,
  UpdateDocumentationPayload,
  UpdateDocumentationFavoritePayload,
  DocumentationActionResult,
} from "../types/documentation.types";

const ENDPOINT = "/documentations";

export const documentationService = {
  // GET - Find All
  findAll: async (params: DocumentationListParams = {}) => {
    const response = await api.get<DocumentationListResponse>(ENDPOINT, {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        search: params.search || undefined,
        category_id: params.category_id,
        source_id: params.source_id,
        is_favorite: params.is_favorite,
        is_active: params.is_active,
      },
    });

    return response.data;
  },

  // GET - Find By ID
  findById: async (id: string) => {
    const response = await api.get<DocumentationDetailResponse>(
      `${ENDPOINT}/${encodeURIComponent(id)}`,
    );

    return response.data;
  },

  // POST - Create
  create: async (payload: CreateDocumentationPayload) => {
    const response = await api.post<DocumentationActionResult>(ENDPOINT, payload);
    return response.data;
  },

  // PUT - Update
  update: async (id: string, payload: UpdateDocumentationPayload) => {
    const response = await api.put<DocumentationActionResult>(
      `${ENDPOINT}/${encodeURIComponent(id)}`,
      payload,
    );

    return response.data;
  },

  // PATCH - Update Favorite
  updateFavorite: async (id: string, payload: UpdateDocumentationFavoritePayload) => {
    const response = await api.patch<DocumentationActionResult>(
      `${ENDPOINT}/${encodeURIComponent(id)}/favorite`,
      payload,
    );

    return response.data;
  },

  // DELETE
  delete: async (id: string) => {
    const response = await api.delete<DocumentationActionResult>(
      `${ENDPOINT}/${encodeURIComponent(id)}`,
    );

    return response.data;
  },
};