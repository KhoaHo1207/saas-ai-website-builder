import nodemailer from "nodemailer";
import { env } from "@/config/env.js";
import { InternalServerError } from "@/errors/index.js";

const transporter = nodemailer.createTransport({
  host: env.SMTP_SERVER,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_LOGIN,
    pass: env.SMTP_KEY,
  },
});

export type SendEmailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

/** Low-level mail sender — không chứa nội dung business. */
export async function sendEmail(input: SendEmailInput): Promise<void> {
  try {
    await transporter.sendMail({
      from: env.SMTP_FROM,
      to: input.to,
      subject: input.subject,
      text: input.text,
      ...(input.html !== undefined ? { html: input.html } : {}),
    });
  } catch (error) {
    throw new InternalServerError("Failed to send email", error);
  }
}
