import type { UserDocument } from "@/models/user.model.js";
import type { PublicUser } from "./user.type.js";

export type UserLike = Pick<UserDocument, "id" | "name" | "email">;

export function toPublicUser(user: UserLike): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}
