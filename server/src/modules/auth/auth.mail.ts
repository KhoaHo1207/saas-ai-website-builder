import { sendEmail } from "@/lib/mailer.js";
import { renderVerificationEmail } from "@/templates/email/index.js";

export async function sendVerificationEmail(options: {
  to: string;
  name: string;
  otp: string;
}): Promise<void> {
  const email = renderVerificationEmail({
    name: options.name,
    otp: options.otp,
    expiresInMinutes: 10,
  });

  await sendEmail({
    to: options.to,
    subject: email.subject,
    text: email.text,
    html: email.html,
  });
}
