"use server";

import axios from "axios";
import { redirect } from "next/navigation";

import {
  setAccessToken,
  clearAccessToken,
} from "@/libs/session";

import { authService } from "../services/auth.service";

import type {
  LoginActionState,
} from "../types/auth.types";

export async function loginAction(
  _previousState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const identifier = String(
    formData.get("identifier") ?? "",
  ).trim();

  const password = String(
    formData.get("password") ?? "",
  );

  if (!identifier || !password) {
    return {
      success: false,
      message: "Email or username and password are required.",
    };
  }

  try {
    const response = await authService.login({
      identifier,
      password,
    });

    if (!response.success || !response.data?.access_token) {
      return {
        success: false,
        message: response.message || "Login failed.",
      };
    }

    const { access_token, expires_in } = response.data;

    if (
      !Number.isSafeInteger(expires_in) ||
      expires_in <= 0
    ) {
      return {
        success: false,
        message: "Invalid session expiration.",
      };
    }

    await setAccessToken(access_token, expires_in);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;

      console.error("[AUTH LOGIN ERROR]", {
        status,
        message: error.response?.data?.message,
      });

      return {
        success: false,
        message:
          status === 401
            ? "Invalid credentials."
            : status === 429
              ? "Too many login attempts. Please try again later."
              : error.response?.data?.message ??
              "Unable to connect to the server.",
      };
    }

    return {
      success: false,
      message: "An unexpected error occurred.",
    };
  }

  redirect("/");
}

export async function logoutAction() {
  await clearAccessToken();

  redirect("/login");
}