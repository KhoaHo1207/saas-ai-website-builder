import type { Request } from "express";
import type { AuthUser } from "@/types/auth-user.js";

/** Request sau middleware `authenticate` — `user.id` luôn là string. */
export type AuthenticatedRequest = Request & {
  user: AuthUser;
};
