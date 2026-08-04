import { z } from "zod";

export const loginBodySchema = z
  .object({
    email: z.email({ error: "Invalid email address" }),
    password: z.string().min(1, { message: "Password is required" }),
  })
  .strict();

export const registerBodySchema = z
  .object({
    name: z.string().trim().min(1, { message: "Name is required" }),
    email: z.email({ error: "Invalid email address" }),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" }),
  })
  .strict();

export const verifyEmailBodySchema = z
  .object({
    email: z.email({ error: "Invalid email address" }),
    otp: z.string().min(1, { message: "OTP is required" }),
  })
  .strict();

export type LoginBody = z.infer<typeof loginBodySchema>;
export type RegisterBody = z.infer<typeof registerBodySchema>;
export type VerifyEmailBody = z.infer<typeof verifyEmailBodySchema>;
