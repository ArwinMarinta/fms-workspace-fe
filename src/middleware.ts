import {
  NextRequest,
  NextResponse,
} from "next/server";

// ==========================================
// CONFIGURATION
// ==========================================

const ACCESS_TOKEN_KEY = "access_token";

// ==========================================
// CHECK TOKEN EXPIRATION
// ==========================================

function isTokenExpired(
  token: string,
): boolean {
  try {
    const parts = token.split(".");

    if (parts.length !== 3) {
      return true;
    }

    const payload = JSON.parse(
      atob(
        parts[1]
          .replace(/-/g, "+")
          .replace(/_/g, "/"),
      ),
    );

    if (
      typeof payload.exp !== "number" ||
      !Number.isFinite(payload.exp)
    ) {
      return true;
    }

    return (
      payload.exp <=
      Math.floor(Date.now() / 1000)
    );
  } catch {
    return true;
  }
}

// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================

export function middleware(
  request: NextRequest,
) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get(
    ACCESS_TOKEN_KEY,
  )?.value;

  const isAuthenticated = Boolean(
    token && !isTokenExpired(token),
  );

  const isLoginPage =
    pathname === "/login";

  // Redirect to Login
  if (
    !isAuthenticated &&
    !isLoginPage
  ) {
    return NextResponse.redirect(
      new URL("/login", request.url),
    );
  }

  // Redirect to Dashboard
  if (
    isAuthenticated &&
    isLoginPage
  ) {
    return NextResponse.redirect(
      new URL("/", request.url),
    );
  }

  // Continue Request
  return NextResponse.next();
}

// ==========================================
// ROUTE CONFIGURATION
// ==========================================

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|css|js)$).*)",
  ],
};