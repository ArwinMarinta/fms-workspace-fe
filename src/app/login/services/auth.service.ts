import "server-only";

import { publicApi } from "@/libs/axios";

import type {
  LoginPayload,
  LoginResponse,
} from "../types/auth.types";

export const authService = {
  login: async (payload: LoginPayload) => {
    const response = await publicApi.post<LoginResponse>(
      "/auth/login",
      payload,
    );

    return response.data;
  },
};