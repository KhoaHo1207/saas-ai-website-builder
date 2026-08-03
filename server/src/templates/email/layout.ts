import { env } from "@/config/env.js";
import { escapeHtml } from "./utils.js";

export type EmailLayoutInput = {
  title: string;
  preheader?: string;
  bodyHtml: string;
};

/**
 * Layout email table-based (tương thích Gmail/Outlook).
 * Logo: dùng APP_LOGO_URL; header tối vì logo client fill trắng.
 */
export function renderEmailLayout(input: EmailLayoutInput): string {
  const brand = escapeHtml(env.APP_NAME);
  const logoUrl = env.APP_LOGO_URL;
  const supportEmail = escapeHtml(env.APP_SUPPORT_EMAIL);
  const year = new Date().getFullYear();
  const preheader = escapeHtml(input.preheader ?? "");
  const title = escapeHtml(input.title);

  const logoBlock = logoUrl
    ? `<img src="${escapeHtml(logoUrl)}" width="40" height="44" alt="${brand}" style="display:block;border:0;outline:none;text-decoration:none;height:44px;width:auto;" />`
    : `<div style="width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg,#38bdf8,#6366f1);line-height:40px;text-align:center;color:#ffffff;font-weight:700;font-size:16px;">${brand.charAt(0)}</div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    ${preheader}
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f1f5f9;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 24px rgba(15,23,42,0.08);">
          <tr>
            <td style="background-color:#0f172a;padding:28px 32px;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="vertical-align:middle;padding-right:14px;">
                    ${logoBlock}
                  </td>
                  <td style="vertical-align:middle;">
                    <div style="color:#ffffff;font-size:20px;font-weight:700;letter-spacing:-0.02em;line-height:1.2;">${brand}</div>
                    <div style="color:#94a3b8;font-size:12px;margin-top:4px;">AI Website Builder</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 32px 28px 32px;color:#0f172a;">
              ${input.bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 28px 32px;">
              <div style="height:1px;background-color:#e2e8f0;line-height:1px;font-size:1px;">&nbsp;</div>
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 32px 32px;color:#64748b;font-size:12px;line-height:1.6;">
              <p style="margin:0 0 8px 0;">Need help? Contact us at <a href="mailto:${supportEmail}" style="color:#2563eb;text-decoration:none;">${supportEmail}</a></p>
              <p style="margin:0;">&copy; ${year} ${brand}. All rights reserved.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
