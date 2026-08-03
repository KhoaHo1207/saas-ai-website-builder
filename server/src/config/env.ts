import { getEnv } from "../utils/get-env.js";

const NODE_ENV = getEnv("NODE_ENV", "development");

export const env = {
  NODE_ENV,
  isProd: NODE_ENV === "production",
  PORT: Number(getEnv("PORT", "5000")),
  FRONTEND_DEV_ORIGINS: getEnv("FRONTEND_DEV_ORIGINS", "http://localhost:3000"),
  FRONTEND_PROD_ORIGINS: getEnv("FRONTEND_PROD_ORIGINS"),
  MONGODB_URI: getEnv("MONGODB_URI"),
  JWT_SECRET: getEnv("JWT_SECRET"),
  JWT_EXPIRES_IN: getEnv("JWT_EXPIRES_IN", "1h"),
  JWT_REFRESH_SECRET: getEnv("JWT_REFRESH_SECRET"),
  JWT_REFRESH_EXPIRES_IN: getEnv("JWT_REFRESH_EXPIRES_IN", "7d"),
} as const;
