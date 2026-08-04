import jwt, { type JwtPayload, type Secret, type SignOptions } from "jsonwebtoken";
import { env } from "@/config/env.js";
import { ErrorCode, UnauthorizedError } from "@/errors/index.js";

export type TokenPayload = {
  sub: string;
};

function signToken(
  payload: TokenPayload,
  secret: Secret,
  expiresIn: string
): string {
  return jwt.sign(payload, secret, {
    expiresIn,
  } as SignOptions);
}

function readUserId(decoded: string | JwtPayload): string {
  if (typeof decoded === "string" || typeof decoded.sub !== "string") {
    return "";
  }
  return decoded.sub.trim();
}

export function signAccessToken(userId: string): string {
  return signToken({ sub: userId }, env.JWT_SECRET, env.JWT_EXPIRES_IN);
}

export function signRefreshToken(userId: string): string {
  return signToken(
    { sub: userId },
    env.JWT_REFRESH_SECRET,
    env.JWT_REFRESH_EXPIRES_IN
  );
}

export function verifyAccessToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  const sub = readUserId(decoded);

  if (!sub) {
    throw new UnauthorizedError(
      "Access token is missing user id",
      ErrorCode.TOKEN_INVALID
    );
  }

  return { sub };
}

export function verifyRefreshToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
  const sub = readUserId(decoded);

  if (!sub) {
    throw new UnauthorizedError(
      "Refresh token is missing user id",
      ErrorCode.TOKEN_INVALID
    );
  }

  return { sub };
}
