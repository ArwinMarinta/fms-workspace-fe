import "server-only";

import { api } from "@/libs/axios";

import type {
  WeeklyStorageListParams,
  WeeklyStorageListResponse,
  WeeklyStorageDetailResponse,
  CreateWeeklyStoragePayload,
  UpdateWeeklyStoragePayload,
} from "../types/weekly-storage.types";

const ENDPOINT = "/weekly-storages";

const findAll = async (
  params: WeeklyStorageListParams = {},
) => {
  const response =
    await api.get<WeeklyStorageListResponse>(
      ENDPOINT,
      {
        params: {
          page: params.page ?? 1,
          limit: params.limit ?? 10,
        },
      },
    );

  return response.data;
};

export const weeklyStorageService = {
  // GET ALL
  findAll,

  // GET ALL HISTORICAL DATA
  findHistory: async () => {
    const first = await findAll({
      page: 1,
      limit: 10,
    });

    if (!first.success) {
      throw new Error(first.message);
    }

    const items = [...first.data.items];

    for (
      let page = 2;
      page <= first.data.pagination.total_pages;
      page++
    ) {
      const response = await findAll({
        page,
        limit: first.data.pagination.limit,
      });

      if (!response.success) {
        throw new Error(response.message);
      }

      items.push(...response.data.items);
    }

    return items;
  },

  // GET LATEST
  findLatest: async () => {
    const response = await api.get<unknown>(
      `${ENDPOINT}/latest`,
    );

    return response.data;
  },

  // GET TRENDS
  findTrends: async () => {
    const response = await api.get<unknown>(
      `${ENDPOINT}/trends`,
    );

    return response.data;
  },

  // GET BY ID
  findById: async (id: string) => {
    const response =
      await api.get<WeeklyStorageDetailResponse>(
        `${ENDPOINT}/${encodeURIComponent(id)}`,
      );

    return response.data;
  },

  // CREATE
  create: async (
    payload: CreateWeeklyStoragePayload,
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
    payload: UpdateWeeklyStoragePayload,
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