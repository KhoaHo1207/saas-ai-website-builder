import type { NextFunction, Request, RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";
import {
  ErrorCode,
  ForbiddenError,
  UnauthorizedError,
} from "@/errors/index.js";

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

type JwtPayload = {
  sub: string;
  role?: string;
};

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    return header.slice("Bearer ".length).trim();
  }

  const cookieToken = req.cookies?.accessToken;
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

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new UnauthorizedError("JWT secret is not configured");
    }

    const decoded = jwt.verify(token, secret) as JwtPayload;

    if (!decoded.sub) {
      throw new UnauthorizedError(
        "Invalid access token",
        ErrorCode.TOKEN_INVALID
      );
    }

    req.user = {
      id: decoded.sub,
      ...(decoded.role !== undefined ? { role: decoded.role } : {}),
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
