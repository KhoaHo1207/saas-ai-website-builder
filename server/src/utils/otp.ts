import { randomInt } from "node:crypto";

/** OTP số, pad đủ độ dài (mặc định 6 chữ số). */
export function generateOtp(length = 6): string {
  const max = 10 ** length;
  return String(randomInt(0, max)).padStart(length, "0");
}

export function otpExpiresAt(minutes = 10): Date {
  return new Date(Date.now() + minutes * 60 * 1000);
}
