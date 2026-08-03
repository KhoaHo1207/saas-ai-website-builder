import { comparePassword, hashPassword } from "@/utils/bcrypt.js";
import { signAccessToken, signRefreshToken } from "@/utils/jwt.js";
import { generateOtp, otpExpiresAt } from "@/utils/otp.js";
import {
  ConflictError,
  ErrorCode,
  UnauthorizedError,
} from "@/errors/index.js";
import { userRepository } from "@/repositories/user.repository.js";
import { sendVerificationEmail } from "./auth.mail.js";
import {
  normalizeEmail,
  toAuthTokens,
  toCreateUserData,
  toLoginResult,
} from "./auth.dto.js";
import type { LoginBody, LoginResult, RegisterBody } from "./auth.type.js";
import type { VerifyEmailBody } from "./auth.validation.js";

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

    if (!user.verified) {
      throw new UnauthorizedError(
        "Please verify your email before logging in",
        ErrorCode.UNAUTHORIZED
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

  async register(input: RegisterBody): Promise<void> {
    const email = normalizeEmail(input.email);

    if (await userRepository.existsByEmail(email)) {
      throw new ConflictError("Email already registered");
    }

    const otp = generateOtp(6);
    const hashedPassword = await hashPassword(input.password);

    const user = await userRepository.create(
      toCreateUserData(input, hashedPassword, {
        otp,
        expiresAt: otpExpiresAt(10),
      })
    );

    try {
      await sendVerificationEmail({
        to: user.email,
        name: user.name,
        otp,
      });
    } catch (error) {
      await userRepository.deleteById(user.id);
      throw error;
    }
  },

  async verifyEmail(input: VerifyEmailBody): Promise<void> {
    const email = normalizeEmail(input.email);
    const user = await userRepository.findByEmailWithVerificationOTP(email);

    if (!user) {
      throw new UnauthorizedError(
        "Invalid email or OTP",
        ErrorCode.INVALID_CREDENTIALS
      );
    }

    if (user.verified) {
      throw new ConflictError("Email already verified");
    }

    if (user.verificationOTPFailedAttempts >= 5) {
      throw new UnauthorizedError(
        "Too many failed attempts",
        ErrorCode.INVALID_CREDENTIALS
      );
    }

    if (user.verificationOTPExpiresAt < new Date()) {
      throw new UnauthorizedError("OTP expired", ErrorCode.INVALID_CREDENTIALS);
    }

    if (user.verificationOTP !== input.otp) {
      await userRepository.updateById(user.id, {
        verificationOTPFailedAttempts: user.verificationOTPFailedAttempts + 1,
      });
      throw new UnauthorizedError(
        "Invalid email or OTP",
        ErrorCode.INVALID_CREDENTIALS
      );
    }

    await userRepository.updateById(user.id, {
      verified: true,
      verificationOTP: "",
      verificationOTPExpiresAt: new Date(0),
      verificationOTPFailedAttempts: 0,
    });
  },
};
