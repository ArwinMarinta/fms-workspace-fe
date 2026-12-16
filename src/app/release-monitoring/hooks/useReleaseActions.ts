"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import {
  mapRelease,
  mapReleasePayload,
} from "../helpers/release.helpers";

import type {
  ReleaseTicket,
  ReleaseDetailResponse,
  CreateReleasePayload,
  UpdateReleasePayload,
} from "../types/release.types";

export function useReleaseActions() {
  const router = useRouter();

  // ========================================
  // CREATE & EDIT DRAWER
  // ========================================

  const [drawerOpen, setDrawerOpen] =
    useState(false);

  const [selectedTicket, setSelectedTicket] =
    useState<ReleaseTicket | null>(null);

  // ========================================
  // DETAIL DRAWER
  // ========================================

  const [detailOpen, setDetailOpen] =
    useState(false);

  const [selectedDetail, setSelectedDetail] =
    useState<ReleaseTicket | null>(null);

  // ========================================
  // DELETE MODAL
  // ========================================

  const [deleteOpen, setDeleteOpen] =
    useState(false);

  const [selectedDelete, setSelectedDelete] =
    useState<ReleaseTicket | null>(null);

  const [isDeleting, setIsDeleting] =
    useState(false);

  const [deleteError, setDeleteError] =
    useState("");

  const deleteLock = useRef(false);

  // ========================================
  // GLOBAL STATE
  // ========================================

  const [isLoading, setIsLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  // ========================================
  // ERROR HANDLER
  // ========================================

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

  // ========================================
  // ENDPOINT
  // ========================================

  const getEndpoint = (
    ticket: ReleaseTicket,
  ) => {
    if (!ticket.apiId) {
      throw new Error(
        "Release ID tidak tersedia dari API.",
      );
    }

    return `/api/releases/${encodeURIComponent(
      ticket.apiId,
    )}`;
  };

  // ========================================
  // CREATE DRAWER
  // ========================================

  const handleAdd = () => {
    setError("");

    setSelectedTicket(null);

    setDetailOpen(false);
    setSelectedDetail(null);

    setDrawerOpen(true);
  };

  // ========================================
  // GET DETAIL
  // ========================================

  const fetchDetail = async (
    ticket: ReleaseTicket,
  ): Promise<ReleaseTicket> => {
    const { data } =
      await axios.get<ReleaseDetailResponse>(
        getEndpoint(ticket),
      );

    if (!data.success) {
      throw new Error(
        data.message ||
        "Failed to retrieve release.",
      );
    }

    return {
      ...mapRelease(data.data),
      apiId:
        data.data.id ?? ticket.apiId,
    };
  };

  // ========================================
  // EDIT DRAWER
  // ========================================

  const handleEdit = async (
    ticket: ReleaseTicket,
  ) => {
    try {
      setIsLoading(true);
      setError("");

      const detail =
        await fetchDetail(ticket);

      setDetailOpen(false);
      setSelectedDetail(null);

      setSelectedTicket(detail);
      setDrawerOpen(true);
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "Failed to retrieve release detail.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ========================================
  // DETAIL DRAWER
  // ========================================

  const handleDetail = async (
    ticket: ReleaseTicket,
  ) => {
    try {
      setIsLoading(true);
      setError("");

      const detail =
        await fetchDetail(ticket);

      setSelectedDetail(detail);
      setDetailOpen(true);
    } catch (error) {
      setError(
        getErrorMessage(
          error,
          "Failed to retrieve release detail.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseDetail = () => {
    setDetailOpen(false);
    setSelectedDetail(null);
  };

  const handleCloseDrawer = () => {
    if (isLoading) return;

    setDrawerOpen(false);
    setSelectedTicket(null);
  };

  // ========================================
  // CREATE & UPDATE
  // ========================================

  const handleSave = async (
    releaseTickets: ReleaseTicket[],
  ) => {
    try {
      setIsLoading(true);
      setError("");

      const ticketCodes =
        releaseTickets.map(
          (ticket) =>
            ticket.ticketId
              .trim()
              .toUpperCase(),
        );

      if (
        new Set(ticketCodes).size !==
        ticketCodes.length
      ) {
        throw new Error(
          "Terdapat Ticket ID yang sama.",
        );
      }

      const items =
        releaseTickets.map(
          mapReleasePayload,
        );

      if (!items.length) {
        throw new Error(
          "Tidak ada tiket yang akan disimpan.",
        );
      }

      if (
        selectedTicket &&
        items.length !== 1
      ) {
        throw new Error(
          "Update hanya mendukung satu release.",
        );
      }

      if (selectedTicket) {
        const payload: UpdateReleasePayload =
          items[0];

        const { data } =
          await axios.put(
            getEndpoint(selectedTicket),
            payload,
          );

        if (data?.success === false) {
          throw new Error(
            data.message ||
            "Failed to update release.",
          );
        }
      } else {
        const payload: CreateReleasePayload = {
          items,
        };

        const { data } =
          await axios.post(
            "/api/releases",
            payload,
          );

        if (data?.success === false) {
          throw new Error(
            data.message ||
            "Failed to create release.",
          );
        }
      }

      setDrawerOpen(false);
      setSelectedTicket(null);

      router.refresh();
    } catch (error) {
      throw new Error(
        getErrorMessage(
          error,
          "Failed to save release.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ========================================
  // OPEN DELETE CONFIRMATION
  // ========================================

  const handleDelete = (
    ticket: ReleaseTicket,
  ) => {
    if (
      isLoading ||
      deleteLock.current
    ) {
      return;
    }

    setDeleteError("");

    setSelectedDelete(ticket);

    setDeleteOpen(true);
  };

  // ========================================
  // CLOSE DELETE CONFIRMATION
  // ========================================

  const handleCloseDelete = () => {
    if (deleteLock.current) return;

    setDeleteOpen(false);
    setSelectedDelete(null);
    setDeleteError("");
  };

  // ========================================
  // CONFIRM DELETE
  // ========================================

  const handleConfirmDelete = async () => {
    if (
      !selectedDelete ||
      deleteLock.current
    ) {
      return;
    }

    deleteLock.current = true;

    try {
      setIsDeleting(true);
      setDeleteError("");

      const { data } =
        await axios.delete(
          getEndpoint(selectedDelete),
        );

      if (data?.success === false) {
        throw new Error(
          data.message ||
          "Failed to delete release.",
        );
      }

      // Close Delete Modal
      setDeleteOpen(false);
      setSelectedDelete(null);

      // Close Detail Drawer
      setDetailOpen(false);
      setSelectedDetail(null);

      // Refresh SSR Data
      router.refresh();
    } catch (error) {
      setDeleteError(
        getErrorMessage(
          error,
          "Failed to delete release.",
        ),
      );
    } finally {
      deleteLock.current = false;
      setIsDeleting(false);
    }
  };

  return {
    // Create & Edit
    drawerOpen,
    selectedTicket,

    // Detail
    detailOpen,
    selectedDetail,

    // Delete
    deleteOpen,
    selectedDelete,
    isDeleting,
    deleteError,

    // Global
    isLoading:
      isLoading || isDeleting,

    error,

    // Handlers
    handleAdd,
    handleEdit,
    handleDetail,
    handleCloseDetail,
    handleCloseDrawer,
    handleSave,

    // Delete Handlers
    handleDelete,
    handleCloseDelete,
    handleConfirmDelete,
  };
}