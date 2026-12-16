import "server-only";

import { api } from "@/libs/axios";

import type {
  QuickAccessListParams,
  QuickAccessListResponse,
  QuickAccessDetailResponse,
  CreateQuickAccessPayload,
  UpdateQuickAccessPayload,
  QuickAccessFavoritePayload,
} from "../types/quick-access.types";

const ENDPOINT = "/quick-access";

export const quickAccessService = {
  findAll: async (params: QuickAccessListParams = {}) => {
    const response = await api.get<QuickAccessListResponse>(
      ENDPOINT,
      {
        params: {
          page: params.page ?? 1,
          limit: params.limit ?? 10,
        },
      },
    );

    return response.data;
  },

  findById: async (id: string) => {
    const response = await api.get<QuickAccessDetailResponse>(
      `${ENDPOINT}/${encodeURIComponent(id)}`,
    );

    return response.data;
  },

  create: async (payload: CreateQuickAccessPayload) => {
    const response = await api.post(ENDPOINT, payload);

    return response.data;
  },

  update: async (
    id: string,
    payload: UpdateQuickAccessPayload,
  ) => {
    const response = await api.put(
      `${ENDPOINT}/${encodeURIComponent(id)}`,
      payload,
    );

    return response.data;
  },

  updateFavorite: async (
    id: string,
    payload: QuickAccessFavoritePayload,
  ) => {
    const response = await api.patch(
      `${ENDPOINT}/${encodeURIComponent(id)}/favorite`,
      payload,
    );

    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(
      `${ENDPOINT}/${encodeURIComponent(id)}`,
    );

    return response.data;
  },
};