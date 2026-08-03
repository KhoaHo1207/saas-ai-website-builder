import type { UserDocument } from "@/models/user.model.js";
import type {
  AuthTokens,
  LoginResult,
  PublicUser,
  RegisterBody,
} from "./auth.type.js";

type UserLike = Pick<UserDocument, "id" | "name" | "email">;

/** Chuẩn hóa email trước khi query / lưu DB. */
export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

/** Map User document → DTO public (không lộ password). */
export function toPublicUser(user: UserLike): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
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

/** Map RegisterBody + password đã hash → payload tạo User. */
export function toCreateUserData(
  input: RegisterBody,
  hashedPassword: string
): {
  name: string;
  email: string;
  password: string;
} {
  return {
    name: input.name.trim(),
    email: normalizeEmail(input.email),
    password: hashedPassword,
  };
}
