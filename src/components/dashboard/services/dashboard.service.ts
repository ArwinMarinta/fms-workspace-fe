import "server-only";

import { api } from "@/libs/axios";

import { releaseService } from "@/app/release-monitoring/services/release.service";

import { mapRelease } from "@/app/release-monitoring/helpers/release.helpers";

import { masterStorages } from "@/app/infrastructure/weekly-storage/constants/weekly-storage.constants";

import {
  mapWeeklyStorage,
  sortStorageReports,
  sortQuickAccesses,
} from "../helpers/dashboard.helpers";

import type {
  DashboardData,
  DashboardListResponse,
  DashboardWeeklyStorageApi,
  DashboardWeeklyStorageResponse,
  DashboardQuickAccess,
  DashboardQuickAccessResponse,
} from "../types/dashboard.types";

// ==========================================
// GET ALL PAGINATION DATA
// ==========================================

async function getAllPages<T>(
  fetchPage: (
    page: number,
  ) => Promise<DashboardListResponse<T>>,
): Promise<T[]> {
  // Get first page
  const firstResponse = await fetchPage(1);

  if (!firstResponse.success) {
    throw new Error(
      firstResponse.message ||
      "Failed to retrieve dashboard data.",
    );
  }

  const items: T[] = [
    ...firstResponse.data.items,
  ];

  const totalPages =
    firstResponse.data.pagination.total_pages;

  if (
    !Number.isInteger(totalPages) ||
    totalPages < 0
  ) {
    throw new Error(
      "Invalid API pagination response.",
    );
  }

  // Get remaining pages
  for (
    let page = 2;
    page <= totalPages;
    page++
  ) {
    const response = await fetchPage(page);

    if (!response.success) {
      throw new Error(
        response.message ||
        `Failed to retrieve page ${page}.`,
      );
    }

    items.push(
      ...response.data.items,
    );
  }

  return items;
}

// ==========================================
// GET RELEASE TICKETS
// ==========================================

async function getReleaseTickets() {
  const items = await getAllPages(
    (page) =>
      releaseService.findAll({
        page,
        limit: 100,
      }),
  );

  return items.map(mapRelease);
}

// ==========================================
// GET WEEKLY STORAGE REPORTS
// ==========================================

async function getWeeklyStorageReports() {
  const items =
    await getAllPages<DashboardWeeklyStorageApi>(
      async (page) => {
        const response =
          await api.get<DashboardWeeklyStorageResponse>(
            "/weekly-storages",
            {
              params: {
                page,
                limit: 10,
              },
            },
          );

        return response.data;
      },
    );

  const reports = items.map(
    mapWeeklyStorage,
  );

  return sortStorageReports(reports);
}

// ==========================================
// GET QUICK ACCESS
// ==========================================

async function getQuickAccesses() {
  const items =
    await getAllPages<DashboardQuickAccess>(
      async (page) => {
        const response =
          await api.get<DashboardQuickAccessResponse>(
            "/quick-access",
            {
              params: {
                page,
                limit: 10,
              },
            },
          );

        return response.data;
      },
    );

  return sortQuickAccesses(items);
}

// ==========================================
// DASHBOARD SERVICE
// ==========================================

export const dashboardService = {
  getReleaseTickets,

  getWeeklyStorageReports,

  getQuickAccesses,

  getData: async (): Promise<DashboardData> => {
    const [
      tickets,
      reports,
      quickAccesses,
    ] = await Promise.all([
      getReleaseTickets(),

      getWeeklyStorageReports(),

      getQuickAccesses(),
    ]);

    return {
      tickets,

      reports,

      quickAccesses,

      storages: masterStorages,
    };
  },
};