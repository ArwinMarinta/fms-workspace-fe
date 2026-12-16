"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import type {
  WeeklyStorage,
} from "../types/weekly-storage.types";

export function useWeeklyStorageActions(
  report?: WeeklyStorage | null,
) {
  const router = useRouter();

  const isEdit = Boolean(report);

  // ==========================================
  // DRAWER STATE
  // ==========================================

  const [openDrawer, setOpenDrawer] =
    useState(false);

  const [isLoading, setIsLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  // ==========================================
  // DELETE MODAL STATE
  // ==========================================

  const [deleteOpen, setDeleteOpen] =
    useState(false);

  const [isDeleting, setIsDeleting] =
    useState(false);

  const [deleteError, setDeleteError] =
    useState("");

  const deleteLock = useRef(false);

  const saveLock = useRef(false);

  // ==========================================
  // ENDPOINT
  // ==========================================

  const endpoint = "/api/weekly-storages";

  const getEndpoint = (id: string) => {
    if (!id) {
      throw new Error(
        "Weekly Storage ID is not available.",
      );
    }

    return `${endpoint}/${encodeURIComponent(id)}`;
  };

  // ==========================================
  // ERROR HANDLER
  // ==========================================

  const getErrorMessage = (
    error: unknown,
    fallback: string,
  ): string => {
    if (axios.isAxiosError(error)) {
      return (
        error.response?.data?.message ??
        fallback
      );
    }

    return error instanceof Error
      ? error.message
      : fallback;
  };

  // ==========================================
  // MAP API PAYLOAD
  // ==========================================

  const mapPayload = (
    weeklyStorage: WeeklyStorage,
  ) => {
    const weekId = Number(
      weeklyStorage.weekId ??
      weeklyStorage.year * 100 +
      weeklyStorage.week,
    );

    if (
      !Number.isInteger(weekId) ||
      weekId <= 0
    ) {
      throw new Error(
        "Invalid monitoring week.",
      );
    }

    if (!weeklyStorage.items.length) {
      throw new Error(
        "Storage items are required.",
      );
    }

    return {
      week_id: weekId,

      notes: weeklyStorage.remarks ?? "",

      items: weeklyStorage.items.map(
        (item) => ({
          storage_id: Number(
            item.storageId,
          ),

          total_gb: Number(
            item.total,
          ),

          used_gb: Number(
            item.used,
          ),

          available_gb: Number(
            (
              Number(item.total) -
              Number(item.used)
            ).toFixed(6),
          ),

          remarks: item.remarks ?? "",
        }),
      ),
    };
  };

  // ==========================================
  // OPEN DRAWER
  // ==========================================

  const handleOpenDrawer = () => {
    if (
      saveLock.current ||
      deleteLock.current
    ) {
      return;
    }

    setError("");

    setOpenDrawer(true);
  };

  // ==========================================
  // CLOSE DRAWER
  // ==========================================

  const handleCloseDrawer = () => {
    if (saveLock.current) return;

    setOpenDrawer(false);

    setError("");
  };

  // ==========================================
  // CREATE & UPDATE
  // ==========================================

  const handleSave = async (
    weeklyStorage: WeeklyStorage,
  ) => {
    if (
      saveLock.current ||
      deleteLock.current
    ) {
      return;
    }

    saveLock.current = true;

    try {
      setIsLoading(true);

      setError("");

      // Convert frontend model to API payload
      const payload =
        mapPayload(weeklyStorage);

      // CREATE / UPDATE
      const { data } =
        isEdit && report
          ? await axios.put(
            getEndpoint(report.id),
            payload,
          )
          : await axios.post(
            endpoint,
            payload,
          );

      // Validate API Response
      if (data?.success === false) {
        throw new Error(
          data.message ||
          "Failed to save weekly storage.",
        );
      }

      // Close Drawer
      setOpenDrawer(false);

      // Refresh SSR Data
      router.refresh();
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to save weekly storage.",
        ),
      );
    } finally {
      saveLock.current = false;

      setIsLoading(false);
    }
  };

  // ==========================================
  // OPEN DELETE CONFIRMATION
  // ==========================================

  const handleDelete = () => {
    if (
      !report ||
      saveLock.current ||
      deleteLock.current
    ) {
      return;
    }

    setError("");

    setDeleteError("");

    setDeleteOpen(true);
  };

  // ==========================================
  // CLOSE DELETE CONFIRMATION
  // ==========================================

  const handleCloseDelete = () => {
    if (deleteLock.current) return;

    setDeleteOpen(false);

    setDeleteError("");
  };

  // ==========================================
  // CONFIRM DELETE
  // ==========================================

  const handleConfirmDelete = async () => {
    if (
      !report ||
      deleteLock.current ||
      saveLock.current
    ) {
      return;
    }

    deleteLock.current = true;

    try {
      setIsDeleting(true);

      setDeleteError("");

      // DELETE - Weekly Storage
      const { data } =
        await axios.delete(
          getEndpoint(report.id),
        );

      // Validate API Response
      if (data?.success === false) {
        throw new Error(
          data.message ||
          "Failed to delete weekly storage.",
        );
      }

      // Close Delete Modal
      setDeleteOpen(false);

      // Refresh SSR Data
      router.refresh();
    } catch (error) {
      setDeleteError(
        getErrorMessage(
          error,
          "Failed to delete weekly storage.",
        ),
      );
    } finally {
      deleteLock.current = false;

      setIsDeleting(false);
    }
  };

  // ==========================================
  // RETURN
  // ==========================================

  return {
    // Mode
    isEdit,

    // Drawer State
    openDrawer,
    isLoading,
    error,

    // Delete Modal State
    deleteOpen,
    isDeleting,
    deleteError,

    // Drawer Actions
    handleOpenDrawer,
    handleCloseDrawer,
    handleSave,

    // Delete Actions
    handleDelete,
    handleCloseDelete,
    handleConfirmDelete,
  };
}