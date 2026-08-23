'use strict';

/**
 * Resend Email Service for PROJECT EUXISS.
 *
 * Sends transactional HTML emails using the Resend REST API (https://resend.com).
 * Includes templates for:
 *   - Email Verification OTP (6-digit code)
 *   - Password Reset
 *   - Welcome Email (with In-Game UID)
 */

const https = require('https');
const config = require('./config');

const RESEND_API_KEY = process.env.RESEND_API_KEY || config.RESEND_API_KEY || 're_6TqdJ96w_GsUSZoPcaAkUFc9RiQBBHuH9';
const EMAIL_FROM = process.env.EMAIL_FROM || config.EMAIL_FROM || 'PROJECT EUXISS <noreply@11-eleven.xyz>';

/**
 * Low-level Resend API sender
 */
function sendEmail({ to, subject, html, text }) {
  return new Promise((resolve, reject) => {
    if (!RESEND_API_KEY) {
      return reject(new Error('RESEND_API_KEY is not configured'));
    }

    const payload = JSON.stringify({
      from: EMAIL_FROM,
      to: Array.isArray(to) ? to : [to],
      reply_to: 'support@11-eleven.xyz',
      subject,
      html,
      text: text || undefined,
    });

    const options = {
      hostname: 'api.resend.com',
      port: 443,
      path: '/emails',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
      timeout: 10000,
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed);
          } else {
            reject(new Error(parsed.message || `Resend error ${res.statusCode}: ${data}`));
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

    req.on('error', (err) => { reject(err); });
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Resend API request timed out'));
    });

    req.write(payload);
    req.end();
  });
}

/**
 * HTML Email Wrapper with EUXISS Brand Theme
 */
function wrapTemplate({ title, content }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      margin: 0; padding: 0;
      background-color: #0d0f12;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #e6edf3;
      -webkit-font-smoothing: antialiased;
    }
    .wrapper {
      width: 100%; max-width: 560px;
      margin: 40px auto;
      background: #161b22;
      border: 1px solid #30363d;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 16px 32px rgba(0, 0, 0, 0.4);
    }
    .header {
      background: linear-gradient(135deg, #1f242c 0%, #161b22 100%);
      padding: 32px 24px;
      text-align: center;
      border-bottom: 1px solid #30363d;
    }
    .brand {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: 3px;
      color: #00f8b9;
      text-transform: uppercase;
      margin: 0;
    }
    .brand-sub {
      font-size: 11px;
      letter-spacing: 1.5px;
      color: #8b949e;
      margin-top: 4px;
      text-transform: uppercase;
    }
    .body {
      padding: 32px 28px;
    }
    .title {
      font-size: 20px;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 16px;
    }
    .text {
      font-size: 15px;
      line-height: 1.6;
      color: #8b949e;
      margin: 0 0 24px;
    }
    .otp-card {
      background: #0d1117;
      border: 1px solid #30363d;
      border-radius: 8px;
      padding: 20px;
      text-align: center;
      margin: 24px 0;
    }
    .otp-code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 36px;
      font-weight: 800;
      letter-spacing: 8px;
      color: #00f8b9;
      margin: 0;
    }
    .otp-hint {
      font-size: 12px;
      color: #8b949e;
      margin-top: 8px;
    }
    .btn {
      display: inline-block;
      background: #00f8b9;
      color: #0d1117;
      font-size: 15px;
      font-weight: 700;
      text-decoration: none;
      padding: 14px 28px;
      border-radius: 6px;
      margin: 16px 0;
    }
    .footer {
      background: #0d1117;
      padding: 20px 24px;
      text-align: center;
      border-top: 1px solid #21262d;
      font-size: 12px;
      color: #6e7681;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <div class="brand">PROJECT EUXISS</div>
      <div class="brand-sub">Official Gaming Network</div>
    </div>
    <div class="body">
      ${content}
    </div>
    <div class="footer">
      &copy; 2026 Project EUXISS. All rights reserved.<br>
      This is an automated security email, please do not reply.
    </div>
  </div>
</body>
</html>`;
}

/**
 * Send Email Verification OTP
 */
async function sendOtpEmail({ to, code, username }) {
  const content = `
    <h1 class="title">Verify Your Email Address</h1>
    <p class="text">Hello <strong>${username || 'Player'}</strong>,</p>
    <p class="text">Thank you for joining Project EUXISS! Use the verification code below to complete your account setup:</p>
    <div class="otp-card">
      <div class="otp-code">${code}</div>
      <div class="otp-hint">Valid for 10 minutes. Never share this code with anyone.</div>
    </div>
    <p class="text">If you did not request this verification, you can safely ignore this email.</p>
  `;
  return sendEmail({
    to,
    subject: `[EUXISS] Your Verification Code: ${code}`,
    html: wrapTemplate({ title: 'Email Verification', content }),
    text: `Your Project EUXISS verification code is: ${code} (Valid for 10 minutes).`,
  });
}

/**
 * Send Welcome Email with In-Game UID
 */
async function sendWelcomeEmail({ to, username, uid }) {
  const content = `
    <h1 class="title">Welcome to Project EUXISS! 🎮</h1>
    <p class="text">Hello <strong>${username || 'Player'}</strong>,</p>
    <p class="text">Your account has been successfully created and linked to the official server!</p>
    <div class="otp-card">
      <div style="font-size: 13px; color: #8b949e; text-transform: uppercase; letter-spacing: 1px;">Your In-Game UID</div>
      <div class="otp-code" style="font-size: 28px; letter-spacing: 3px;">${uid}</div>
    </div>
    <p class="text">You can now launch Free Fire, login with your account, and enjoy the game!</p>
  `;
  return sendEmail({
    to,
    subject: `Welcome to Project EUXISS - Account Activated (UID: ${uid})`,
    html: wrapTemplate({ title: 'Welcome to EUXISS', content }),
    text: `Welcome to Project EUXISS! Your account is active. In-game UID: ${uid}.`,
  });
}

/**
 * Send Password Reset Email
 */
async function sendPasswordResetEmail({ to, username, code, resetUrl }) {
  const content = `
    <h1 class="title">Reset Your Password</h1>
    <p class="text">Hello <strong>${username || 'Player'}</strong>,</p>
    <p class="text">We received a request to reset your password. Use the verification code below to set a new password:</p>
    <div class="otp-card">
      <div class="otp-code">${code}</div>
      <div class="otp-hint">Valid for 15 minutes.</div>
    </div>
    ${resetUrl ? `<div style="text-align:center;"><a class="btn" href="${resetUrl}">Reset Password Online</a></div>` : ''}
    <p class="text">If you did not request a password reset, please secure your account immediately.</p>
  `;
  return sendEmail({
    to,
    subject: `[EUXISS] Password Reset Request`,
    html: wrapTemplate({ title: 'Password Reset', content }),
    text: `Your Project EUXISS password reset code is: ${code}`,
  });
}

module.exports = {
  sendEmail,
  sendOtpEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
};
