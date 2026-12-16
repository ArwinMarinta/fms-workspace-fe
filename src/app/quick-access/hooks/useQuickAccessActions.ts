"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import type {
  QuickAccess,
  CreateQuickAccessPayload,
} from "../types/quick-access.types";

export function useQuickAccessActions(
  item?: QuickAccess,
) {
  const router = useRouter();

  const isEdit = Boolean(item);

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

  const actionLock = useRef(false);

  const deleteLock = useRef(false);

  // ==========================================
  // ENDPOINT
  // ==========================================

  const endpoint = item
    ? `/api/quick-access/${encodeURIComponent(item.id)}`
    : "/api/quick-access";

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

    if (error instanceof Error) {
      return error.message;
    }

    return fallback;
  };

  // ==========================================
  // OPEN DRAWER
  // ==========================================

  const handleOpenDrawer = () => {
    if (
      actionLock.current ||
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
    if (actionLock.current) return;

    setError("");

    setOpenDrawer(false);
  };

  // ==========================================
  // CREATE & UPDATE
  // ==========================================

  const handleSave = async (
    payload: CreateQuickAccessPayload,
  ) => {
    if (
      actionLock.current ||
      deleteLock.current
    ) {
      return;
    }

    actionLock.current = true;

    try {
      setIsLoading(true);

      setError("");

      const { data } = isEdit
        ? await axios.put(
          endpoint,
          payload,
        )
        : await axios.post(
          endpoint,
          payload,
        );

      if (data?.success === false) {
        throw new Error(
          data.message ||
          "Failed to save quick access.",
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
          "Failed to save quick access.",
        ),
      );
    } finally {
      actionLock.current = false;

      setIsLoading(false);
    }
  };

  // ==========================================
  // OPEN DELETE CONFIRMATION
  // ==========================================

  const handleDelete = () => {
    if (
      !item ||
      actionLock.current ||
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
      !item ||
      deleteLock.current ||
      actionLock.current
    ) {
      return;
    }

    deleteLock.current = true;

    try {
      setIsDeleting(true);

      setDeleteError("");

      const { data } =
        await axios.delete(endpoint);

      if (data?.success === false) {
        throw new Error(
          data.message ||
          "Failed to delete quick access.",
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
          "Failed to delete quick access.",
        ),
      );
    } finally {
      deleteLock.current = false;

      setIsDeleting(false);
    }
  };

  // ==========================================
  // UPDATE FAVORITE
  // ==========================================

  const handleFavorite = async () => {
    if (
      !item ||
      actionLock.current ||
      deleteLock.current
    ) {
      return;
    }

    actionLock.current = true;

    try {
      setIsLoading(true);

      setError("");

      const { data } =
        await axios.patch(
          `${endpoint}/favorite`,
          {
            is_favorite:
              !item.is_favorite,
          },
        );

      if (data?.success === false) {
        throw new Error(
          data.message ||
          "Failed to update favorite.",
        );
      }

      // Refresh SSR Data
      router.refresh();
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "Failed to update favorite.",
        ),
      );
    } finally {
      actionLock.current = false;

      setIsLoading(false);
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

    // Favorite Action
    handleFavorite,
  };
}