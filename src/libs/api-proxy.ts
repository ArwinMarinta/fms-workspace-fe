import "server-only";

import axios from "axios";
import { NextRequest, NextResponse } from "next/server";

import { api } from "./axios";
import { getAccessToken } from "./session";

interface RouteContext {
  params: Promise<{
    path: string[];
  }>;
}

const ALLOWED_MODULES = new Set([
  "documentations",
  "releases",
  "weekly-storages",
  "quick-access",
  "feature-historicals",
]);

const RESPONSE_HEADERS = {
  "Cache-Control": "private, no-store",
};

// Centralized Error Response
function errorResponse(
  message: string,
  status: number,
) {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status,
      headers: RESPONSE_HEADERS,
    },
  );
}

// Centralized API Proxy Handler
async function handler(
  request: NextRequest,
  { params }: RouteContext,
) {
  try {
    const { path } = await params;

    const method = request.method.toUpperCase();

    // ========================================
    // 1. Validate Endpoint
    // ========================================
    if (!path.length || !ALLOWED_MODULES.has(path[0])) {
      return errorResponse("Route not found", 404);
    }

    const invalidPath = path.some(
      (segment) =>
        !/^[a-zA-Z0-9_.-]+$/.test(segment) ||
        segment === "." ||
        segment === "..",
    );

    if (invalidPath) {
      return errorResponse("Invalid request path", 400);
    }

    // ========================================
    // 2. Validate Request Origin
    // ========================================
    const isMutation = [
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
    ].includes(method);

    if (isMutation) {
      const origin = request.headers.get("origin");

      const allowedOrigin = process.env.APP_ORIGIN
        ? new URL(process.env.APP_ORIGIN).origin
        : request.nextUrl.origin;

      if (origin !== allowedOrigin) {
        return errorResponse("Invalid request origin", 403);
      }
    }

    // ========================================
    // 3. Validate Authentication
    // ========================================
    const token = await getAccessToken();

    if (!token) {
      return errorResponse("Unauthenticated", 401);
    }

    // ========================================
    // 4. Build Backend Endpoint
    // ========================================

    // Example:
    // /api/documentations
    // becomes /documentations
    //
    // API_BASE_URL already contains /api/v1
    const endpoint = `/${path
      .map(encodeURIComponent)
      .join("/")}`;

    // ========================================
    // 5. Query Parameters
    // ========================================
    const queryParams = new URLSearchParams(
      request.nextUrl.search,
    );

    // ========================================
    // 6. Request Body
    // ========================================
    let payload: unknown;

    if (isMutation) {
      const body = await request.text();

      if (body.trim()) {
        try {
          payload = JSON.parse(body);
        } catch {
          return errorResponse("Invalid JSON body", 400);
        }
      }
    }

    // ========================================
    // 7. Forward Request to Go API
    // ========================================
    const response = await api.request({
      url: endpoint,
      method,
      params: queryParams,
      data: payload,

      // Prevent unexpected redirects
      maxRedirects: 0,

      // Preserve backend status code
      validateStatus: () => true,
    });

    // ========================================
    // 8. Handle Empty Response
    // ========================================
    if (
      response.status === 204 ||
      response.status === 205 ||
      response.status === 304
    ) {
      return new NextResponse(null, {
        status: response.status,
        headers: RESPONSE_HEADERS,
      });
    }

    // ========================================
    // 9. Handle Unexpected Redirect
    // ========================================
    if (
      response.status >= 300 &&
      response.status < 400
    ) {
      return errorResponse(
        "Unexpected backend redirect",
        502,
      );
    }

    // ========================================
    // 10. Handle Backend Server Error
    // ========================================
    if (response.status >= 500) {
      console.error("[API PROXY BACKEND ERROR]", {
        method,
        endpoint,
        status: response.status,
      });

      return errorResponse(
        "Backend service unavailable",
        response.status,
      );
    }

    // ========================================
    // 11. Return Backend Response
    // ========================================
    return NextResponse.json(
      response.data ?? null,
      {
        status: response.status,
        headers: RESPONSE_HEADERS,
      },
    );
  } catch (error) {
    // Axios Error
    if (axios.isAxiosError(error)) {
      console.error("[API PROXY ERROR]", {
        code: error.code,
        status: error.response?.status,
        message: error.message,
      });

      if (error.code === "ECONNABORTED") {
        return errorResponse(
          "Backend request timeout",
          504,
        );
      }

      return errorResponse(
        "Unable to connect to backend service",
        502,
      );
    }

    // Unexpected Error
    console.error(
      "[API PROXY ERROR]",
      error instanceof Error
        ? error.message
        : "Unknown error",
    );

    return errorResponse(
      "Internal server error",
      500,
    );
  }
}

// Export HTTP Handlers
export const handlers = {
  GET: handler,
  POST: handler,
  PUT: handler,
  PATCH: handler,
  DELETE: handler,
};