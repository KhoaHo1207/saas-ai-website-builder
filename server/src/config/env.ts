import dotenv from "dotenv";
dotenv.config();

import { durationToMs, getEnv } from "@/utils/get-env.js";

function parseOrigins(raw: string): string[] {
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const NODE_ENV = getEnv("NODE_ENV", "development");
const isProd = NODE_ENV === "production";

const FRONTEND_ORIGINS = isProd
  ? parseOrigins(getEnv("FRONTEND_PROD_ORIGINS"))
  : parseOrigins(getEnv("FRONTEND_DEV_ORIGINS", "http://localhost:3000"));

if (isProd && FRONTEND_ORIGINS.length === 0) {
  throw new Error("FRONTEND_PROD_ORIGINS must not be empty in production");
}

const JWT_EXPIRES_IN = getEnv("JWT_EXPIRES_IN", "1h");
const JWT_REFRESH_EXPIRES_IN = getEnv("JWT_REFRESH_EXPIRES_IN", "7d");

export const env = {
  NODE_ENV,
  isProd,
  PORT: Number(getEnv("PORT", "5000")),
  FRONTEND_ORIGINS,
  MONGODB_URI: getEnv("MONGODB_URI"),
  JWT_SECRET: getEnv("JWT_SECRET"),
  JWT_EXPIRES_IN,
  JWT_REFRESH_SECRET: getEnv("JWT_REFRESH_SECRET"),
  JWT_REFRESH_EXPIRES_IN,

  ACCESS_TOKEN_MAX_AGE_MS: durationToMs(JWT_EXPIRES_IN, 60 * 60 * 1000),
  REFRESH_TOKEN_MAX_AGE_MS: durationToMs(
    JWT_REFRESH_EXPIRES_IN,
    7 * 24 * 60 * 60 * 1000
  ),

  SMTP_KEY: getEnv("SMTP_KEY"),
  SMTP_SERVER: getEnv("SMTP_SERVER"),
  SMTP_PORT: Number(getEnv("SMTP_PORT")),
  SMTP_FROM: getEnv("SMTP_FROM"),
  SMTP_LOGIN: getEnv("SMTP_LOGIN"),

  APP_NAME: getEnv("APP_NAME", "Builder AI"),
  APP_LOGO_URL: getEnv(
    "APP_LOGO_URL",
    `${FRONTEND_ORIGINS[0] ?? "http://localhost:3000"}/logo.svg`
  ),
  APP_SUPPORT_EMAIL: getEnv("APP_SUPPORT_EMAIL", "support@builderai.app"),
} as const;
