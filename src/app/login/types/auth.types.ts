import type { ApiResponse } from "@/types/api.types";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  username: string;
  role: string;
  is_active: boolean;
  last_login_at: string;
  created_at: string;
  updated_at: string;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface LoginData {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: AuthUser;
}

export type LoginResponse = ApiResponse<LoginData>;

export interface LoginActionState {
  success: boolean;
  message: string | null;
}