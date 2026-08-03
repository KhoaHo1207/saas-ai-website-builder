import type { Response } from "express";
import { asyncHandler } from "@/middlewares/index.js";
import { authService } from "./auth.service.js";
import {
  AUTH_COOKIE,
  accessCookieOptions,
  refreshCookieOptions,
} from "./auth.cookies.js";
import type { AuthTokens, LoginBody, RegisterBody } from "./auth.type.js";

function setAuthCookies(res: Response, tokens: AuthTokens) {
  res.cookie(AUTH_COOKIE.ACCESS, tokens.accessToken, accessCookieOptions);
  res.cookie(AUTH_COOKIE.REFRESH, tokens.refreshToken, refreshCookieOptions);
}

export const authController = {
  login: asyncHandler(async (req, res) => {
    const body = req.body as LoginBody;
    const result = await authService.login(body);

    setAuthCookies(res, result.tokens);

    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      data: { user: result.user },
    });
  }),

  register: asyncHandler(async (req, res) => {
    const body = req.body as RegisterBody;
    const result = await authService.register(body);

    setAuthCookies(res, result.tokens);

    res.status(201).json({
      success: true,
      message: "Registered successfully",
      data: { user: result.user },
    });
  }),
};
