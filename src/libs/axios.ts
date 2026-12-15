import "server-only";

import axios from "axios";

import { getAccessToken } from "./session";

const baseURL = process.env.API_BASE_URL;

if (!baseURL) {
  throw new Error("API_BASE_URL is not configured");
}

const config = {
  baseURL,
  timeout: 30000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
};

export const publicApi = axios.create(config);

export const api = axios.create(config);

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();

  if (!token) {
    throw new Error("Unauthenticated");
  }

  config.headers.set(
    "Authorization",
    `Bearer ${token}`,
  );

  return config;
});