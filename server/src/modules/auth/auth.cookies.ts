import type { CookieOptions } from "express";
import { env } from "@/config/env.js";

export const AUTH_COOKIE = {
  ACCESS: "accessToken",
  REFRESH: "refreshToken",
} as const;

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: "lax",
};

/** Access cookie — gửi kèm mọi request API. */
export const accessCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: "/",
  maxAge: env.ACCESS_TOKEN_MAX_AGE_MS,
};

/** Refresh cookie — chỉ gửi tới endpoint refresh. */
export const refreshCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  path: "/api/v1/auth/refresh",
  maxAge: env.REFRESH_TOKEN_MAX_AGE_MS,
};

export const clearAccessCookieOptions: CookieOptions = {
  ...accessCookieOptions,
  maxAge: 0,
};

export const clearRefreshCookieOptions: CookieOptions = {
  ...refreshCookieOptions,
  maxAge: 0,
};
