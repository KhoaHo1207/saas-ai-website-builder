import { ErrorCode } from "./errorCodes.js";

export type FieldError = {
  field: string;
  message: string;
  code?: string;
};

type AppErrorOptions = {
  statusCode: number;
  code: ErrorCode;
  message: string;
  details?: FieldError[] | Record<string, unknown> | unknown;
  isOperational?: boolean;
  cause?: unknown;
};

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: ErrorCode;
  readonly isOperational: boolean;
  readonly details?: FieldError[] | Record<string, unknown> | unknown;

  constructor(options: AppErrorOptions) {
    super(options.message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = this.constructor.name;
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.isOperational = options.isOperational ?? true;

    if (options.details !== undefined) {
      this.details = options.details;
    }

    Error.captureStackTrace?.(this, this.constructor);
  }
}

export class BadRequestError extends AppError {
  constructor(message = "Bad request", details?: AppErrorOptions["details"]) {
    super({
      statusCode: 400,
      code: ErrorCode.BAD_REQUEST,
      message,
      ...(details !== undefined ? { details } : {}),
    });
  }
}

export class ValidationError extends AppError {
  constructor(
    message = "Validation failed",
    details?: FieldError[] | Record<string, unknown>
  ) {
    super({
      statusCode: 400,
      code: ErrorCode.VALIDATION_ERROR,
      message,
      ...(details !== undefined ? { details } : {}),
    });
  }
}

export class UnauthorizedError extends AppError {
  constructor(
    message = "Authentication required",
    code: ErrorCode = ErrorCode.UNAUTHORIZED
  ) {
    super({
      statusCode: 401,
      code,
      message,
    });
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to perform this action") {
    super({
      statusCode: 403,
      code: ErrorCode.FORBIDDEN,
      message,
    });
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super({
      statusCode: 404,
      code: ErrorCode.NOT_FOUND,
      message,
    });
  }
}

export class ConflictError extends AppError {
  constructor(
    message = "Resource already exists",
    details?: AppErrorOptions["details"]
  ) {
    super({
      statusCode: 409,
      code: ErrorCode.CONFLICT,
      message,
      ...(details !== undefined ? { details } : {}),
    });
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = "Too many requests, please try again later") {
    super({
      statusCode: 429,
      code: ErrorCode.TOO_MANY_REQUESTS,
      message,
    });
  }
}

export class InternalServerError extends AppError {
  constructor(message = "Internal server error", cause?: unknown) {
    super({
      statusCode: 500,
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message,
      isOperational: false,
      ...(cause !== undefined ? { cause } : {}),
    });
  }
}
