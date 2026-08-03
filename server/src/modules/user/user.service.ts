import { NotFoundError } from "@/errors/AppError.js";
import { ErrorCode } from "@/errors/errorCodes.js";
import { userRepository } from "@/repositories/user.repository.js";
import { toPublicUser } from "../auth/auth.dto.js";
import type { PublicUser } from "../auth/auth.type.js";

export const userService = {
  async getMe(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId);

    if (!user) {
      throw new NotFoundError(ErrorCode.NOT_FOUND);
    }

    return toPublicUser(user);
  },
};
