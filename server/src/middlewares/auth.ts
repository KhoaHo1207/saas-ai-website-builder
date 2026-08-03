import type { NextFunction, Request, RequestHandler, Response } from "express";
import {
  ErrorCode,
  ForbiddenError,
  UnauthorizedError,
} from "@/errors/index.js";
import { verifyAccessToken } from "@/utils/jwt.js";
import { AUTH_COOKIE } from "@/modules/auth/auth.cookies.js";

export type AuthUser = {
  id: string;
  role?: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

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

/** Requires a valid JWT (Authorization: Bearer <token> or accessToken cookie). */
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

    if (!decoded.sub) {
      throw new UnauthorizedError(
        "Invalid access token",
        ErrorCode.TOKEN_INVALID
      );
    }

    req.user = {
      id: decoded.sub,
    };

    next();
  } catch (error) {
    next(error);
  }
};

/** Requires the authenticated user to have one of the allowed roles. */
export const authorize = (...roles: string[]): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(
        new UnauthorizedError("Authentication required", ErrorCode.UNAUTHORIZED)
      );
    }

    if (roles.length > 0 && !roles.includes(req.user.role ?? "")) {
      return next(new ForbiddenError("Insufficient permissions"));
    }

    return next();
  };
};
