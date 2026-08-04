import type { NextFunction, Request, RequestHandler, Response } from "express";

type AsyncHandlerFn<Req extends Request = Request> = (
  req: Req,
  res: Response,
  next: NextFunction
) => Promise<unknown> | unknown;

/**
 * Wraps async route handlers so rejected promises are forwarded to the error middleware.
 * Pass AuthenticatedRequest for routes behind `authenticate`.
 */
export const asyncHandler = <Req extends Request = Request>(
  handler: AsyncHandlerFn<Req>
): RequestHandler => {
  return (req, res, next) => {
    Promise.resolve(handler(req as Req, res, next)).catch(next);
  };
};
