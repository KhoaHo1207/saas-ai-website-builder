import { NotFoundError } from "@/errors/index.js";
import { userRepository } from "@/repositories/user.repository.js";
import { toPublicUser } from "./user.dto.js";
import type { PublicUser } from "./user.type.js";

export const userService = {
  async getMe(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError("User not found");
    }

    return toPublicUser(user);
  },
};
