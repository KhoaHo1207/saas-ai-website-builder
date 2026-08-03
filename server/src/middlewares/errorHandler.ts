import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import mongoose from "mongoose";
import {
  AppError,
  ErrorCode,
  type FieldError,
  UnauthorizedError,
  ValidationError,
  ConflictError,
  BadRequestError,
  NotFoundError,
} from "@/errors/index.js";
import { env } from "@/config/env.js";

type ErrorBody = {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: FieldError[] | Record<string, unknown> | unknown;
    stack?: string;
  };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getErrorName(error: unknown): string {
  if (isRecord(error) && typeof error.name === "string") {
    return error.name;
  }
  return "";
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (isRecord(error) && typeof error.message === "string")
    return error.message;
  return "Unexpected error";
}

function formatZodIssues(error: ZodError): FieldError[] {
  return error.issues.map((issue) => {
    const field = issue.path.length > 0 ? issue.path.join(".") : "root";
    return {
      field,
      message: issue.message,
      code: issue.code,
    };
  });
}

function normalizeError(error: unknown): AppError {
  // Already an operational AppError
  if (error instanceof AppError) {
    return error;
  }

  // Zod validation
  if (error instanceof ZodError) {
    return new ValidationError("Validation failed", formatZodIssues(error));
  }

  // Malformed JSON body (express.json)
  if (error instanceof SyntaxError && "body" in error) {
    return new BadRequestError("Invalid JSON payload");
  }

  const name = getErrorName(error);
  const message = getErrorMessage(error);

  // JWT errors (jsonwebtoken)
  if (name === "TokenExpiredError") {
    return new UnauthorizedError(
      "Access token has expired",
      ErrorCode.TOKEN_EXPIRED
    );
  }
  if (name === "JsonWebTokenError") {
    return new UnauthorizedError(
      "Invalid access token",
      ErrorCode.TOKEN_INVALID
    );
  }
  if (name === "NotBeforeError") {
    return new UnauthorizedError(
      "Access token is not active yet",
      ErrorCode.TOKEN_INVALID
    );
  }

  // Mongoose CastError (invalid ObjectId, etc.)
  if (error instanceof mongoose.Error.CastError) {
    return new AppError({
      statusCode: 400,
      code: ErrorCode.CAST_ERROR,
      message: `Invalid ${error.path}: ${String(error.value)}`,
      details: {
        field: error.path,
        value: error.value,
        kind: error.kind,
      },
    });
  }

  // Mongoose ValidationError
  if (error instanceof mongoose.Error.ValidationError) {
    const details: FieldError[] = Object.values(error.errors).map((err) => ({
      field: err.path,
      message: err.message,
      code: err.kind,
    }));
    return new ValidationError("Database validation failed", details);
  }

  // Mongo duplicate key (E11000)
  if (isRecord(error) && error.code === 11000) {
    const keyValue = isRecord(error.keyValue) ? error.keyValue : {};
    const fields = Object.keys(keyValue);
    const details: FieldError[] = fields.map((field) => ({
      field,
      message: `${field} already exists`,
      code: ErrorCode.DUPLICATE_KEY,
    }));

    return new ConflictError(
      fields.length > 0
        ? `Duplicate value for: ${fields.join(", ")}`
        : "Duplicate key violation",
      details
    );
  }

  // Document not found helpers that some libs throw by name
  if (name === "DocumentNotFoundError") {
    return new NotFoundError(message || "Document not found");
  }

  // Unknown / unexpected
  return new AppError({
    statusCode: 500,
    code: ErrorCode.INTERNAL_SERVER_ERROR,
    message: "Internal server error",
    isOperational: false,
    cause: error,
  });
}

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const normalized = normalizeError(err);
  const isDev = !env.isProd;

  if (!normalized.isOperational || normalized.statusCode >= 500) {
    console.error("[error]", {
      method: req.method,
      url: req.originalUrl,
      code: normalized.code,
      message: normalized.message,
      cause: normalized.cause ?? err,
      stack: normalized.stack,
    });
  }

  const body: ErrorBody = {
    success: false,
    error: {
      code: normalized.code,
      message: normalized.isOperational
        ? normalized.message
        : "Internal server error",
    },
  };

  if (normalized.details !== undefined && normalized.isOperational) {
    body.error.details = normalized.details;
  }

  if (isDev && normalized.stack) {
    body.error.stack = normalized.stack;
  }

  res.status(normalized.statusCode).json(body);
};
