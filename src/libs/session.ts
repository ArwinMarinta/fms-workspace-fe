import "server-only";

import { cookies } from "next/headers";

const COOKIE_NAME = "access_token";

export async function getAccessToken() {
  const cookieStore = await cookies();

  return cookieStore.get(COOKIE_NAME)?.value;
}

export async function setAccessToken(
  token: string,
  expiresIn: number,
) {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: expiresIn,
  });
}

export async function clearAccessToken() {
  const cookieStore = await cookies();

  cookieStore.delete(COOKIE_NAME);
}