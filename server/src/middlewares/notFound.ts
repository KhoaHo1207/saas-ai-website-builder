import type { RequestHandler } from "express";
import { NotFoundError } from "../errors/index.js";

/** Catch-all for unmatched routes. Must be registered after all routers. */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new NotFoundError(`Cannot ${req.method} ${req.originalUrl}`));
};
