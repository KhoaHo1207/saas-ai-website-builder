import type { RequestHandler } from "express";
import { asyncHandler } from "@/middlewares/index.js";
import { authService } from "./auth.service.js";
import {
  AUTH_COOKIE,
  accessCookieOptions,
  refreshCookieOptions,
} from "./auth.cookies.js";
import type { LoginBody } from "./auth.type.js";

const login: RequestHandler = asyncHandler(async (req, res) => {
  const body = req.body as LoginBody;
  const result = await authService.login(body);

  res.cookie(
    AUTH_COOKIE.ACCESS,
    result.tokens.accessToken,
    accessCookieOptions
  );
  res.cookie(
    AUTH_COOKIE.REFRESH,
    result.tokens.refreshToken,
    refreshCookieOptions
  );

  res.status(200).json({
    success: true,
    message: "Logged in successfully",
    data: result,
  });
});

export const authController: {
  login: RequestHandler;
} = {
  login,
};
