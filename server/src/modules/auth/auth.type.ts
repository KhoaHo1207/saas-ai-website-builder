export type { LoginBody, RegisterBody } from "./auth.validation.js";

export type PublicUser = {
  id: string;
  name: string;
  email: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type LoginResult = {
  user: PublicUser;
  tokens: AuthTokens;
};
