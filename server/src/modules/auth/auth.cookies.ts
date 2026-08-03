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
  path: "/",
};

export const accessCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  maxAge: 60 * 60 * 1000, // 1h — khớp JWT_EXPIRES_IN mặc định
};

export const refreshCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7d — khớp JWT_REFRESH_EXPIRES_IN mặc định
};

/** Dùng khi logout để clear cookie. */
export const clearCookieOptions: CookieOptions = {
  ...baseCookieOptions,
  maxAge: 0,
};
