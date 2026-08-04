import type { NextFunction, Request, RequestHandler, Response } from "express";
import {
  ErrorCode,
  ForbiddenError,
  UnauthorizedError,
} from "@/errors/index.js";
import { verifyAccessToken } from "@/utils/jwt.js";
import { AUTH_COOKIE } from "@/constants/auth-cookies.js";
import type { AuthUser } from "@/types/auth-user.js";
import type { AuthenticatedRequest } from "@/types/authenticated-request.js";

export type { AuthUser, AuthenticatedRequest };

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    return header.slice("Bearer ".length).trim();
  }

  const cookieToken = req.cookies?.[AUTH_COOKIE.ACCESS];
  if (typeof cookieToken === "string" && cookieToken.length > 0) {
    return cookieToken;
  }

  return null;
}

function assertAuthUser(user: AuthUser | undefined): asserts user is AuthUser {
  if (!user?.id || typeof user.id !== "string" || user.id.trim() === "") {
    throw new UnauthorizedError(
      "Invalid access token payload",
      ErrorCode.TOKEN_INVALID
    );
  }
}

/** Requires a valid JWT with non-empty `sub` (user id). */
export const authenticate: RequestHandler = (req, _res, next) => {
  try {
    const token = extractBearerToken(req);

    if (!token) {
      throw new UnauthorizedError(
        "Access token is missing",
        ErrorCode.TOKEN_MISSING
      );
    }

    const decoded = verifyAccessToken(token);
    const userId = typeof decoded.sub === "string" ? decoded.sub.trim() : "";

    if (!userId) {
      throw new UnauthorizedError(
        "Access token is missing user id",
        ErrorCode.TOKEN_INVALID
      );
    }

    const user: AuthUser = { id: userId };
    assertAuthUser(user);
    (req as AuthenticatedRequest).user = user;

    next();
  } catch (error) {
    next(error);
  }
};

/** Requires the authenticated user to have one of the allowed roles. */
export const authorize = (...roles: string[]): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const user = (req as AuthenticatedRequest).user;
    assertAuthUser(user);

    if (roles.length > 0 && !roles.includes(user.role ?? "")) {
      return next(new ForbiddenError("Insufficient permissions"));
    }

    return next();
  };
};
