const axios = require("axios");
const nodemailer = require("nodemailer");

const resolveSenderEmail = () =>
  process.env.SENDER_EMAIL || "space.cosmovoid@gmail.com";

const sendViaBrevoAPI = async (options) => {
  const payload = {
    sender: {
      email: resolveSenderEmail(),
      name: options.fromName || "Cosmovoid",
    },
    to: [{ email: options.to }],
    subject: options.subject,
    htmlContent: options.html,
  };

  if (options.replyTo) {
    payload.replyTo = { email: options.replyTo };
  }

  await axios.post("https://api.brevo.com/v3/smtp/email", payload, {
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "api-key": process.env.BREVO_API_KEY,
    },
    timeout: 10000,
  });
};

const sendViaSMTP = async (options) => {
  const isBrevoLogin = process.env.EMAIL_USER?.endsWith("@smtp-brevo.com");
  const configuredHost = process.env.SMTP_HOST;
  const host =
    isBrevoLogin && (!configuredHost || configuredHost === "smtp.gmail.com")
      ? "smtp-relay.brevo.com"
      : configuredHost || "smtp-relay.brevo.com";

  const configuredPort = Number(process.env.SMTP_PORT);
  const port =
    host === "smtp-relay.brevo.com" && configuredPort === 465
      ? 587
      : configuredPort || 587;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"${options.fromName || "Cosmovoid"}" <${resolveSenderEmail()}>`,
    to: options.to,
    replyTo: options.replyTo,
    subject: options.subject,
    html: options.html,
  });
};

exports.sendMailViaBrevoAPI = async (options) => {
  const errors = [];

  if (process.env.BREVO_API_KEY) {
    try {
      await sendViaBrevoAPI(options);
      return;
    } catch (err) {
      const detail = err.response?.data?.message || err.response?.data || err.message;
      console.error("Brevo API Error:", detail);
      errors.push(`Brevo API: ${typeof detail === "string" ? detail : JSON.stringify(detail)}`);
    }
  }

  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      await sendViaSMTP(options);
      return;
    } catch (err) {
      console.error("SMTP Error:", err.message);
      errors.push(`SMTP: ${err.message}`);
    }
  }

  throw new Error(
    errors.length
      ? `Failed to send email (${errors.join(" | ")})`
      : "Email delivery is not configured (missing BREVO_API_KEY or SMTP credentials)"
  );
};

exports.sendOTPEmail = async (to, otp) => {
  await exports.sendMailViaBrevoAPI({
    to,
    subject: "Your Cosmovoid verification code",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;background:#0a0a0a;color:#e4e4e7;border-radius:16px;border:1px solid #27272a">
        <h2 style="margin:0 0 8px;font-size:22px;color:#fff">Verify your email</h2>
        <p style="margin:0 0 24px;color:#a1a1aa;font-size:14px">Use the code below to complete your Cosmovoid signup. It expires in <strong style="color:#fff">10 minutes</strong>.</p>
        <div style="text-align:center;padding:24px;background:#18181b;border-radius:12px;letter-spacing:0.3em;font-size:32px;font-weight:700;color:#ffffff">${otp}</div>
        <p style="margin:24px 0 0;font-size:12px;color:#52525b">If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
};

exports.sendPasswordResetEmail = async (to, otp) => {
  await exports.sendMailViaBrevoAPI({
    to,
    subject: "Reset your Cosmovoid password",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;background:#0a0a0a;color:#e4e4e7;border-radius:16px;border:1px solid #27272a">
        <h2 style="margin:0 0 8px;font-size:22px;color:#fff">Password reset</h2>
        <p style="margin:0 0 24px;color:#a1a1aa;font-size:14px">Use the code below to reset your password. It expires in <strong style="color:#fff">10 minutes</strong>.</p>
        <div style="text-align:center;padding:24px;background:#18181b;border-radius:12px;letter-spacing:0.3em;font-size:32px;font-weight:700;color:#f97316">${otp}</div>
        <p style="margin:24px 0 0;font-size:12px;color:#52525b">If you didn't request a password reset, your account is safe — just ignore this email.</p>
      </div>
    `,
  });
};
