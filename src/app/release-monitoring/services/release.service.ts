import "server-only";

import { api } from "@/libs/axios";

import type {
  ReleaseListParams,
  ReleaseListResponse,
  ReleaseDetailResponse,
  CreateReleasePayload,
  UpdateReleasePayload,
} from "../types/release.types";

const ENDPOINT = "/releases";

export const releaseService = {
  // GET ALL
  findAll: async (
    params: ReleaseListParams = {
      page: 1,
      limit: 25,
    },
  ) => {
    const response =
      await api.get<ReleaseListResponse>(
        ENDPOINT,
        {
          params: {
            page: params.page,
            limit: params.limit,

            ...(params.search
              ? { search: params.search }
              : {}),

            ...(params.release_status_id
              ? {
                release_status_id:
                  params.release_status_id,
              }
              : {}),
          },
        },
      );

    return response.data;
  },

  // GET BY ID
  findById: async (id: string) => {
    const response =
      await api.get<ReleaseDetailResponse>(
        `${ENDPOINT}/${encodeURIComponent(id)}`,
      );

    return response.data;
  },

  // BULK CREATE
  create: async (
    payload: CreateReleasePayload,
  ) => {
    const response = await api.post(
      ENDPOINT,
      payload,
    );

    return response.data;
  },

  // UPDATE
  update: async (
    id: string,
    payload: UpdateReleasePayload,
  ) => {
    const response = await api.put(
      `${ENDPOINT}/${encodeURIComponent(id)}`,
      payload,
    );

    return response.data;
  },

  // DELETE
  delete: async (id: string) => {
    const response = await api.delete(
      `${ENDPOINT}/${encodeURIComponent(id)}`,
    );

    return response.data;
  },
};