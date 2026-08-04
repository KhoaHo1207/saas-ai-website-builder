export type { LoginBody, RegisterBody } from "./auth.validation.js";
export type { PublicUser } from "@/modules/user/user.type.js";

import type { PublicUser } from "@/modules/user/user.type.js";

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type LoginResult = {
  user: PublicUser;
  tokens: AuthTokens;
};
