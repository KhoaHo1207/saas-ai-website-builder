import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { env } from "@/config/env.js";

export type TokenPayload = {
  sub: string;
};

function signToken(payload: TokenPayload, secret: Secret, expiresIn: string): string {
  return jwt.sign(payload, secret, {
    expiresIn,
  } as SignOptions);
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
  return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as TokenPayload;
}
