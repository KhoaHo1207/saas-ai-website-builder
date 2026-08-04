import type { AuthTokens, LoginResult, RegisterBody } from "./auth.type.js";
import {
  toPublicUser,
  type UserLike,
} from "@/modules/user/user.dto.js";

export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

export function toAuthTokens(
  accessToken: string,
  refreshToken: string
): AuthTokens {
  return { accessToken, refreshToken };
}

export function toLoginResult(user: UserLike, tokens: AuthTokens): LoginResult {
  return {
    user: toPublicUser(user),
    tokens,
  };
}

export function toCreateUserData(
  input: RegisterBody,
  hashedPassword: string,
  verification: {
    otp: string;
    expiresAt: Date;
  }
): {
  name: string;
  email: string;
  password: string;
  verified: boolean;
  verificationOTP: string;
  verificationOTPExpiresAt: Date;
  verificationOTPFailedAttempts: number;
} {
  return {
    name: input.name.trim(),
    email: normalizeEmail(input.email),
    password: hashedPassword,
    verified: false,
    verificationOTP: verification.otp,
    verificationOTPExpiresAt: verification.expiresAt,
    verificationOTPFailedAttempts: 0,
  };
}
