"use strict";

/**
 * Resend Email Service for PROJECT EUXISS.
 *
 * Sends transactional HTML emails using the Resend REST API (https://resend.com).
 * Includes templates for:
 *   - Email Verification OTP (6-digit code)
 *   - Password Reset
 *   - Welcome Email (with In-Game UID)
 *
 * Visual theme matches the light EUXISS brand palette (paper/ink/coral) used on
 * auth.11-eleven.xyz. Colors are hardcoded (not CSS variables) because most
 * mail clients strip <style> custom properties and inline `var()` usage.
 */

const https = require("https");
const config = require("./config");

const RESEND_API_KEY =
  process.env.RESEND_API_KEY || config.RESEND_API_KEY || "";
const EMAIL_FROM =
  process.env.EMAIL_FROM ||
  config.EMAIL_FROM ||
  "PROJECT EUXISS <noreply@11-eleven.xyz>";

/**
 * Low-level Resend API sender
 */
function sendEmail({ to, subject, html, text }) {
  return new Promise((resolve, reject) => {
    if (!RESEND_API_KEY) {
      return reject(new Error("RESEND_API_KEY is not configured"));
    }

    const payload = JSON.stringify({
      from: EMAIL_FROM,
      to: Array.isArray(to) ? to : [to],
      reply_to: "support@11-eleven.xyz",
      subject,
      html,
      text: text || undefined,
    });

    const options = {
      hostname: "api.resend.com",
      port: 443,
      path: "/emails",
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(payload),
      },
      timeout: 10000,
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed);
          } else {
            reject(
              new Error(
                parsed.message || `Resend error ${res.statusCode}: ${data}`,
              ),
            );
          }
        } catch (e) {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve({ data });
          } else {
            reject(new Error(`Resend HTTP ${res.statusCode}: ${data}`));
          }
        }
      });
    });

    req.on("error", (err) => {
      reject(err);
    });
    req.on("timeout", () => {
      req.destroy();
      reject(new Error("Resend API request timed out"));
    });

    req.write(payload);
    req.end();
  });
}

/**
 * HTML Email Wrapper with EUXISS Brand Theme (Matching auth.11-eleven.xyz light theme)
 */
function wrapTemplate({ title, badge = "SECURITY VERIFICATION", content }) {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${title}</title>
  <style type="text/css">
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; height: 100% !important; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; }
    @media screen and (max-width: 600px) {
      .email-container { width: 100% !important; padding: 8px !important; }
      .otp-digit { font-size: 30px !important; letter-spacing: 8px !important; padding-left: 8px !important; }
    }
    /* ── Dark Mode ── */
    @media (prefers-color-scheme: dark) {
      body, .em-body-outer { background-color: #0a0a0a !important; color: #f0f0f0 !important; }
      .em-container { background: #111111 !important; border-color: #2a2a2a !important; box-shadow: 0 20px 40px -15px rgba(0,0,0,0.6) !important; }
      .em-header { background: #111111 !important; border-bottom-color: #1e1e1e !important; }
      .em-brand-name { color: #f0f0f0 !important; }
      .em-badge { background-color: #0d2318 !important; border-color: #1a4a30 !important; color: #00f8b9 !important; }
      .em-body-cell { background: #111111 !important; }
      .em-heading { color: #f0f0f0 !important; }
      .em-paragraph { color: #b0b8c1 !important; }
      .em-strong { color: #f0f0f0 !important; }
      .em-code-box { background: #0a0a0a !important; border-color: #1a4a30 !important; }
      .em-code-label { color: #8b96a0 !important; }
      .em-code-value { color: #00f8b9 !important; }
      .em-code-badge { background-color: #0d2318 !important; border-color: #1a4a30 !important; color: #00f8b9 !important; }
      .em-notice-box { background: #0d0d0d !important; border-color: #1e1e1e !important; color: #8b96a0 !important; }
      .em-notice-strong { color: #f0f0f0 !important; }
      .em-footer { background-color: #0d0d0d !important; border-top-color: #1e1e1e !important; }
      .em-footer-link { color: #8b96a0 !important; }
      .em-footer-text { color: #4a5568 !important; }
      .em-footer-dot { color: #333 !important; }
    }
  </style>
</head>
<body class="em-body-outer" style="margin: 0; padding: 0; background-color: #f1f5f9; color: #1e293b;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="em-body-outer" style="background-color: #f1f5f9; min-height: 100vh;">
    <tr>
      <td align="center" style="padding: 40px 16px 40px;">
        <!-- Container -->
        <table role="presentation" class="email-container em-container" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 520px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.07);">

          <!-- Top Gradient Accent Bar -->
          <tr>
            <td height="5" style="background: linear-gradient(90deg, #00f8b9 0%, #00d9a3 50%, #4effcb 100%); font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Header / Brand -->
          <tr>
            <td align="center" class="em-header" style="padding: 32px 32px 24px; text-align: center; border-bottom: 1px solid #f1f5f9; background: #ffffff;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                <!-- Logo -->
                <tr>
                  <td align="center" style="padding-bottom: 14px;">
                    <a href="https://auth.11-eleven.xyz" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="https://cdn.11-eleven.xyz/assets/branding/logo.png" alt="EUXISS" width="56" height="56" style="display: block; width: 56px; height: 56px; max-width: 56px; border: 0; outline: none; text-decoration: none; margin: 0 auto;" />
                    </a>
                  </td>
                </tr>
                <!-- Server Name -->
                <tr>
                  <td align="center" style="padding-bottom: 8px;">
                    <div class="em-brand-name" style="font-size: 17px; font-weight: 800; letter-spacing: 3px; color: #0f172a; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                      EUXISS <span style="color: #00a37e;">SERVER</span>
                    </div>
                  </td>
                </tr>
                <!-- Badge -->
                <tr>
                  <td align="center">
                    <div class="em-badge" style="display: inline-block; font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #008f6e; background-color: #ecfdf5; border: 1px solid #a7f3d0; padding: 4px 12px; border-radius: 20px;">
                      ${badge}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td class="em-body-cell" style="padding: 32px 32px 28px; background: #ffffff;">
              ${content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="em-footer" style="padding: 24px 32px; background-color: #f8fafc; border-top: 1px solid #f1f5f9; text-align: center;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="center" style="padding-bottom: 14px;">
                    <a href="https://auth.11-eleven.xyz/login" class="em-footer-link" style="color: #64748b; font-size: 12px; text-decoration: none; font-weight: 600; margin: 0 10px;">Sign In</a>
                    <span class="em-footer-dot" style="color: #cbd5e1;">&bull;</span>
                    <a href="https://download.11-eleven.xyz/" class="em-footer-link" style="color: #64748b; font-size: 12px; text-decoration: none; font-weight: 600; margin: 0 10px;">Download Game</a>
                    <span class="em-footer-dot" style="color: #cbd5e1;">&bull;</span>
                    <a href="https://auth.11-eleven.xyz/keys" class="em-footer-link" style="color: #64748b; font-size: 12px; text-decoration: none; font-weight: 600; margin: 0 10px;">Access Keys</a>
                  </td>
                </tr>
                <tr>
                  <td align="center" class="em-footer-text" style="font-size: 11px; line-height: 1.6; color: #94a3b8;">
                    &copy; 2026 Project EUXISS. All rights reserved.<br>
                    Official Free Fire Private Server Network &bull; Automated Security Mail
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Send Email Verification OTP
 */
async function sendOtpEmail({ to, code, username }) {
  const content = `
    <h2 class="em-heading" style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 10px; letter-spacing: -0.3px; text-align: center;">
      Verify Your Email
    </h2>
    <p class="em-paragraph" style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 24px; text-align: center;">
      Hello <strong class="em-strong" style="color: #0f172a;">${username || 'Player'}</strong>, welcome to Project EUXISS! Use the 6-digit confirmation code below to activate your account:
    </p>

    <!-- OTP Code Box -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="em-code-box" style="background: #f8fafc; border: 1.5px solid #a7f3d0; border-radius: 14px; margin-bottom: 22px;">
      <tr>
        <td align="center" style="padding: 24px 16px;">
          <div class="em-code-label" style="font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #64748b; margin-bottom: 8px;">
            VERIFICATION CODE
          </div>
          <div class="otp-digit em-code-value" style="font-family: 'Space Grotesk', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 40px; font-weight: 900; letter-spacing: 12px; padding-left: 12px; color: #008f6e; margin: 8px 0;">
            ${code}
          </div>
          <div class="em-code-badge" style="display: inline-block; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 20px; padding: 4px 14px; font-size: 11.5px; color: #059669; font-weight: 600; margin-top: 8px;">
            🕒 Expires in 10 minutes
          </div>
        </td>
      </tr>
    </table>

    <!-- Security Tips -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="em-notice-box" style="background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #00a37e; border-radius: 8px; margin-bottom: 12px;">
      <tr>
        <td style="padding: 14px 16px; font-size: 12.5px; line-height: 1.5; color: #475569;">
          <strong class="em-notice-strong" style="color: #0f172a;">🛡️ Security Notice:</strong> Never share this code with anyone. EUXISS staff will never ask for your code or password.
        </td>
      </tr>
    </table>
  `;

  return sendEmail({
    to,
    subject: `[EUXISS] Your Verification Code: ${code}`,
    html: wrapTemplate({ title: 'Email Verification', badge: 'VERIFY ACCOUNT', content }),
    text: `Your Project EUXISS verification code is: ${code}\nThis code is valid for 10 minutes.\nIf you did not request this, please ignore this email.`,
  });
}

/**
 * Send Welcome Email with In-Game UID
 */
async function sendWelcomeEmail({ to, username, uid }) {
  const content = `
    <h2 class="em-heading" style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 10px; letter-spacing: -0.3px; text-align: center;">
      Welcome to EUXISS! 🎮
    </h2>
    <p class="em-paragraph" style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 24px; text-align: center;">
      Hello <strong class="em-strong" style="color: #0f172a;">${username || 'Player'}</strong>, your account has been successfully created and linked to the dedicated high-speed server!
    </p>

    <!-- UID Box -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="em-code-box" style="background: #f8fafc; border: 1.5px solid #a7f3d0; border-radius: 14px; margin-bottom: 24px;">
      <tr>
        <td align="center" style="padding: 22px 16px;">
          <div class="em-code-label" style="font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #64748b; margin-bottom: 6px;">
            YOUR ACCOUNT UID
          </div>
          <div class="em-code-value" style="font-family: 'Space Grotesk', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 32px; font-weight: 900; letter-spacing: 4px; color: #008f6e;">
            ${uid}
          </div>
          <div class="em-code-label" style="font-size: 11.5px; color: #64748b; margin-top: 6px;">
            Keep your UID safe • Used for matchmaking
          </div>
        </td>
      </tr>
    </table>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
      <tr>
        <td align="center">
          <a href="https://download.11-eleven.xyz/" style="display: inline-block; background: #00f8b9; color: #0f172a; font-size: 14px; font-weight: 800; text-decoration: none; padding: 14px 32px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.5px; box-shadow: 0 8px 20px rgba(0, 248, 185, 0.3);">
            Download Game Client
          </a>
        </td>
      </tr>
    </table>
  `;

  return sendEmail({
    to,
    subject: `Welcome to Project EUXISS - Account Activated (UID: ${uid})`,
    html: wrapTemplate({ title: 'Welcome to EUXISS', badge: 'ACCOUNT ACTIVATED', content }),
    text: `Welcome to Project EUXISS, ${username}!\nYour in-game UID is: ${uid}\nDownload the client: https://download.11-eleven.xyz/`,
  });
}

/**
 * Send Password Reset Email
 */
async function sendPasswordResetEmail({ to, username, code, resetUrl }) {
  const content = `
    <h2 class="em-heading" style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0 0 10px; letter-spacing: -0.3px; text-align: center;">
      Reset Your Password
    </h2>
    <p class="em-paragraph" style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 24px; text-align: center;">
      Hello <strong class="em-strong" style="color: #0f172a;">${username || 'Player'}</strong>, we received a request to reset your password. Use this code to continue:
    </p>

    <!-- Reset Code Box -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="em-code-box" style="background: #f8fafc; border: 1.5px solid #a7f3d0; border-radius: 14px; margin-bottom: 22px;">
      <tr>
        <td align="center" style="padding: 22px 16px;">
          <div class="em-code-label" style="font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #64748b; margin-bottom: 6px;">
            RESET CODE
          </div>
          <div class="otp-digit em-code-value" style="font-family: 'Space Grotesk', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 40px; font-weight: 900; letter-spacing: 12px; padding-left: 12px; color: #008f6e; margin: 8px 0;">
            ${code}
          </div>
          <div class="em-code-badge" style="display: inline-block; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 20px; padding: 4px 14px; font-size: 11.5px; color: #059669; font-weight: 600; margin-top: 6px;">
            🕒 Valid for 15 minutes
          </div>
        </td>
      </tr>
    </table>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="em-notice-box" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
      <tr>
        <td style="padding: 14px 16px; font-size: 12.5px; line-height: 1.5; color: #475569;">
          If you did not request a password reset, please ignore this email. Your password remains unchanged.
        </td>
      </tr>
    </table>
  `;

  return sendEmail({
    to,
    subject: `[EUXISS] Password Reset Code: ${code}`,
    html: wrapTemplate({ title: 'Password Reset', badge: 'PASSWORD RECOVERY', content }),
    text: `Your Project EUXISS password reset code is: ${code} (Valid for 15 minutes).`,
  });
}

module.exports = {
  sendEmail,
  sendOtpEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
};
