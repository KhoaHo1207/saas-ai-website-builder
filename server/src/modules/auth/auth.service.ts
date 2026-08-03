import { comparePassword, hashPassword } from "@/utils/bcrypt.js";
import { signAccessToken, signRefreshToken } from "@/utils/jwt.js";
import {
  ConflictError,
  ErrorCode,
  UnauthorizedError,
} from "@/errors/index.js";
import { userRepository } from "@/repositories/user.repository.js";
import {
  normalizeEmail,
  toAuthTokens,
  toCreateUserData,
  toLoginResult,
} from "./auth.dto.js";
import type { LoginBody, LoginResult, RegisterBody } from "./auth.type.js";

function issueTokensForUser(userId: string) {
  return toAuthTokens(signAccessToken(userId), signRefreshToken(userId));
}

export const authService = {
  async login(input: LoginBody): Promise<LoginResult> {
    const email = normalizeEmail(input.email);
    const user = await userRepository.findByEmailWithPassword(email);

    if (!user) {
      throw new UnauthorizedError(
        "Invalid email or password",
        ErrorCode.INVALID_CREDENTIALS
      );
    }

    const isPasswordValid = await comparePassword(
      input.password,
      user.password
    );

    if (!isPasswordValid) {
      throw new UnauthorizedError(
        "Invalid email or password",
        ErrorCode.INVALID_CREDENTIALS
      );
    }

    return toLoginResult(user, issueTokensForUser(user.id));
  },

  async register(input: RegisterBody): Promise<LoginResult> {
    const email = normalizeEmail(input.email);

    if (await userRepository.existsByEmail(email)) {
      throw new ConflictError("Email already registered");
    }

    const hashedPassword = await hashPassword(input.password);
    const user = await userRepository.create(
      toCreateUserData(input, hashedPassword)
    );

    return toLoginResult(user, issueTokensForUser(user.id));
  },
};
