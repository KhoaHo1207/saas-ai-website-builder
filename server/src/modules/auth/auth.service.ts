import { User } from "@/models/user.model.js";
import { comparePassword } from "@/utils/bcrypt.js";
import { signAccessToken, signRefreshToken } from "@/utils/jwt.js";
import { ErrorCode, UnauthorizedError } from "@/errors/index.js";
import type { LoginBody, LoginResult } from "./auth.type.js";

export const authService = {
  async login(input: LoginBody): Promise<LoginResult> {
    const email = input.email.toLowerCase().trim();

    const user = await User.findOne({ email }).select("+password");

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

    const tokens = {
      accessToken: signAccessToken(user.id),
      refreshToken: signRefreshToken(user.id),
    };

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      tokens,
    };
  },
};
