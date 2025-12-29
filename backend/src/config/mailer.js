import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendVerificationCodeEmail({ to, code, purpose }) {
  const subject =
    purpose === "resetpass" ? "Password reset code" : "Verify your email";

  const text =
    purpose === "resetpass"
      ? `Your password reset code is: ${code}\nThis code expires soon.`
      : `Your verification code is: ${code}\nThis code expires soon.`;

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject,
    text,
  });
}
