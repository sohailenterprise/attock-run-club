const crypto = require('crypto');

const sha256 = (val) => crypto.createHash('sha256').update(String(val)).digest('hex');

const generateVerificationArtifacts = () => {
  const otp = String(crypto.randomInt(100000, 999999));
  const rawToken = crypto.randomBytes(32).toString('hex');
  return {
    otp,
    rawToken,
    otpHash: sha256(otp),
    verifyTokenHash: sha256(rawToken),
    otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
  };
};

const sendVerificationEmail = async ({ email, name, otp, rawToken }) => {
  const clientUrl = process.env.CLIENT_URL || process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  const verifyLink = `${clientUrl}/verify-email?token=${encodeURIComponent(rawToken)}&email=${encodeURIComponent(email)}`;

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:540px;margin:0 auto;padding:24px;border:1px solid #E5E7EB;border-radius:12px;">
      <h2 style="color:#111827;margin:0 0 8px;">Welcome to Attock Run Club, ${name || 'Runner'}!</h2>
      <p style="color:#4B5563;font-size:14px;">Use the 6-digit verification code below or click the button to verify your account. This code expires in 5 minutes.</p>
      <div style="margin:20px 0;padding:16px;background:#F9FAFB;border-radius:10px;text-align:center;font-size:28px;font-weight:800;letter-spacing:6px;color:#E85D04;">
        ${otp}
      </div>
      <div style="text-align:center;margin:20px 0;">
        <a href="${verifyLink}" style="display:inline-block;padding:12px 24px;background:#E85D04;color:#FFFFFF;text-decoration:none;border-radius:999px;font-weight:700;font-size:14px;">
          Verify Email Address
        </a>
      </div>
      <p style="color:#6B7280;font-size:12px;">If you did not create an Attock Run Club account, you can safely ignore this email.</p>
    </div>
  `;

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpUser || !smtpPass) {
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  let nodemailer;
  try {
    nodemailer = require('nodemailer');
  } catch {
    return { sent: false, reason: 'NODEMAILER_NOT_INSTALLED' };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: smtpUser, pass: smtpPass },
  });

  await transporter.sendMail({
    from: `"Attock Run Club" <${smtpUser}>`,
    to: email,
    subject: 'Verify your Attock Run Club account',
    html,
  });

  return { sent: true };
};

module.exports = {
  sha256,
  generateVerificationArtifacts,
  sendVerificationEmail,
};
