import { env } from "@/config/env.js";
import { renderEmailLayout } from "./layout.js";
import { escapeHtml } from "./utils.js";

export type VerificationEmailInput = {
  name: string;
  otp: string;
  expiresInMinutes?: number;
};

export type RenderedEmail = {
  subject: string;
  text: string;
  html: string;
};

export function renderVerificationEmail(
  input: VerificationEmailInput
): RenderedEmail {
  const name = escapeHtml(input.name);
  const otp = escapeHtml(input.otp);
  const minutes = input.expiresInMinutes ?? 10;
  const brand = env.APP_NAME;

  const subject = `Verify your email — ${brand}`;

  const text = [
    `Hi ${input.name},`,
    "",
    `Welcome to ${brand}!`,
    `Your verification code is: ${input.otp}`,
    "",
    `This code expires in ${minutes} minutes.`,
    "If you did not create an account, you can ignore this email.",
    "",
    `— The ${brand} team`,
  ].join("\n");

  const bodyHtml = `
    <h1 style="margin:0 0 12px 0;font-size:24px;line-height:1.3;font-weight:700;color:#0f172a;">
      Verify your email
    </h1>
    <p style="margin:0 0 20px 0;font-size:15px;line-height:1.6;color:#334155;">
      Hi <strong>${name}</strong>, welcome to <strong>${escapeHtml(brand)}</strong>!
      Use the code below to verify your email address and activate your account.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;">
      <tr>
        <td align="center" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:22px 16px;">
          <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#64748b;margin-bottom:10px;">
            Verification code
          </div>
          <div style="font-size:32px;font-weight:750;letter-spacing:0.35em;color:#0f172a;font-family:Consolas,Monaco,monospace;">
            ${otp}
          </div>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;color:#475569;">
      This code expires in <strong>${minutes} minutes</strong>.
    </p>
    <p style="margin:0;font-size:13px;line-height:1.6;color:#94a3b8;">
      If you did not create an account, you can safely ignore this email.
    </p>
  `;

  return {
    subject,
    text,
    html: renderEmailLayout({
      title: subject,
      preheader: `Your ${brand} verification code is ${input.otp}`,
      bodyHtml,
    }),
  };
}
