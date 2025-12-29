import bcrypt from "bcrypt";
import { db } from "../db/db.js";
import { sendVerificationCodeEmail } from "../config/mailer.js";

function makeCode() {
  // 6-digit code
  return String(Math.floor(100000 + Math.random() * 900000));
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60000);
}

function normalizeRole(role) {
  return role === "provider" ? "provider" : "customer";
}

function isValidNepalMobile10(phone) {
  // 10 digits, typically starts with 96/97/98 (you can loosen if you want)
  return /^(96|97|98)\d{8}$/.test(phone);
}

export async function signup(req, res, next) {
  try {
    const { fullName, email, password, phoneNumber, role } = req.body;

    if (!fullName || !email || !password || !phoneNumber) {
      return res.status(400).json({ ok: false, message: "Missing fields" });
    }
    if (!isValidNepalMobile10(phoneNumber)) {
      return res.status(400).json({
        ok: false,
        message: "Invalid Nepali phone number (10 digits, starts 96/97/98)",
      });
    }

    const finalRole = normalizeRole(role);
    const passwordHash = await bcrypt.hash(password, 10);

    const code = makeCode();
    const codeHash = await bcrypt.hash(code, 10);

    const ttl = Number(process.env.CODE_TTL_MINUTES || 10);
    const expiresAt = addMinutes(new Date(), ttl);

    // If already verified user exists
    const [existingUser] = await db.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    if (existingUser.length) {
      return res.status(409).json({ ok: false, message: "Email already exists" });
    }

    // Upsert into pending_users (resend code if exists)
    await db.query(
      `
      INSERT INTO pending_users (full_name, email, phone, role, password_hash, verification_code_hash, code_expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        full_name=VALUES(full_name),
        phone=VALUES(phone),
        role=VALUES(role),
        password_hash=VALUES(password_hash),
        verification_code_hash=VALUES(verification_code_hash),
        code_expires_at=VALUES(code_expires_at)
      `,
      [fullName, email, `+977${phoneNumber}`, finalRole, passwordHash, codeHash, expiresAt]
    );

    await sendVerificationCodeEmail({ to: email, code, purpose: "verifyuser" });

    return res.json({
      ok: true,
      message: "Verification code sent to email",
      email,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyUser(req, res, next) {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      return res.status(400).json({ ok: false, message: "Missing email/code" });
    }

    const [rows] = await db.query(
      "SELECT * FROM pending_users WHERE email = ? LIMIT 1",
      [email]
    );
    if (!rows.length) {
      return res.status(404).json({ ok: false, message: "No pending user found" });
    }

    const pending = rows[0];
    const now = new Date();
    if (new Date(pending.code_expires_at) < now) {
      return res.status(400).json({ ok: false, message: "Code expired" });
    }

    const ok = await bcrypt.compare(code, pending.verification_code_hash);
    if (!ok) {
      return res.status(400).json({ ok: false, message: "Invalid code" });
    }

    // Move to users
    await db.query(
      `
      INSERT INTO users (full_name, email, phone, role, password_hash, email_verified)
      VALUES (?, ?, ?, ?, ?, 1)
      `,
      [pending.full_name, pending.email, pending.phone, pending.role, pending.password_hash]
    );

    // Delete pending
    await db.query("DELETE FROM pending_users WHERE email = ?", [email]);

    return res.json({ ok: true, message: "User verified and created" });
  } catch (err) {
    // handle duplicate insert edge-case
    if (String(err.message || "").includes("Duplicate")) {
      return res.status(409).json({ ok: false, message: "User already verified" });
    }
    next(err);
  }
}

export async function requestPasswordReset(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ ok: false, message: "Email required" });

    const [u] = await db.query("SELECT id FROM users WHERE email=? LIMIT 1", [email]);
    if (!u.length) {
      // don’t leak existence
      return res.json({ ok: true, message: "If email exists, code sent", email });
    }

    const code = makeCode();
    const codeHash = await bcrypt.hash(code, 10);

    const ttl = Number(process.env.CODE_TTL_MINUTES || 10);
    const expiresAt = addMinutes(new Date(), ttl);

    // store reset code (replace old)
    await db.query("DELETE FROM password_resets WHERE email = ?", [email]);
    await db.query(
      "INSERT INTO password_resets (email, reset_code_hash, code_expires_at) VALUES (?, ?, ?)",
      [email, codeHash, expiresAt]
    );

    await sendVerificationCodeEmail({ to: email, code, purpose: "resetpass" });

    return res.json({ ok: true, message: "If email exists, code sent", email });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json({ ok: false, message: "Missing fields" });
    }

    const [rows] = await db.query(
      "SELECT * FROM password_resets WHERE email = ? LIMIT 1",
      [email]
    );
    if (!rows.length) {
      return res.status(400).json({ ok: false, message: "Invalid or expired reset request" });
    }

    const reset = rows[0];
    if (new Date(reset.code_expires_at) < new Date()) {
      return res.status(400).json({ ok: false, message: "Code expired" });
    }

    const ok = await bcrypt.compare(code, reset.reset_code_hash);
    if (!ok) {
      return res.status(400).json({ ok: false, message: "Invalid code" });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await db.query("UPDATE users SET password_hash=? WHERE email=?", [newHash, email]);

    await db.query("DELETE FROM password_resets WHERE email=?", [email]);

    return res.json({ ok: true, message: "Password updated successfully" });
  } catch (err) {
    next(err);
  }
}


export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ ok: false, message: "Missing email/password" });
    }

    // If user is still pending (not verified)
    const [pending] = await db.query(
      "SELECT email FROM pending_users WHERE email=? LIMIT 1",
      [email]
    );
    if (pending.length) {
      return res.status(403).json({
        ok: false,
        code: "NOT_VERIFIED",
        message: "Email not verified. Please verify first.",
      });
    }

    // Normal login
    const [users] = await db.query("SELECT * FROM users WHERE email=? LIMIT 1", [email]);
    if (!users.length) {
      return res.status(401).json({ ok: false, message: "Invalid credentials" });
    }

    const user = users[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ ok: false, message: "Invalid credentials" });
    }

    // For now, no JWT (you can add later)
    return res.json({
      ok: true,
      message: "Login success",
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}
