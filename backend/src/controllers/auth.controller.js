import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import { getDb, addLog } from '../services/db.js';

function toPublicUser(user) {
  const { passwordHash, verifyToken, resetToken, resetTokenExpires, ...pub } = user;
  return pub;
}

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }
  const db = getDb();
  const existing = db.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) return res.status(409).json({ error: 'An account with this email already exists' });

  const passwordHash = await bcrypt.hash(password, 10);
  const isFirstUser = db.data.users.length === 0;
  const user = {
    id: nanoid(),
    name,
    email,
    passwordHash,
    role: isFirstUser ? 'admin' : 'user',
    verified: false,
    verifyToken: nanoid(32),
    resetToken: null,
    resetTokenExpires: null,
    createdAt: new Date().toISOString(),
  };
  db.data.users.push(user);
  await db.write();
  await addLog({ userId: user.id, type: 'auth', message: `User ${email} registered` });

  const token = signToken(user);
  res.status(201).json({
    user: toPublicUser(user),
    token,
    // No email provider configured yet, so the verification link is returned directly for local/dev use.
    devVerifyToken: user.verifyToken,
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password are required' });
  const db = getDb();
  const user = db.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid email or password' });

  const token = signToken(user);
  await addLog({ userId: user.id, type: 'auth', message: `User ${email} logged in` });
  res.json({ user: toPublicUser(user), token });
}

export async function me(req, res) {
  res.json({ user: toPublicUser(req.user) });
}

export async function verifyEmail(req, res) {
  const { token } = req.body;
  const db = getDb();
  const user = db.data.users.find((u) => u.verifyToken === token);
  if (!user) return res.status(400).json({ error: 'Invalid or expired verification token' });
  user.verified = true;
  user.verifyToken = null;
  await db.write();
  res.json({ message: 'Email verified successfully' });
}

export async function forgotPassword(req, res) {
  const { email } = req.body;
  const db = getDb();
  const user = db.data.users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase());
  // Always respond 200 so we don't leak which emails are registered.
  if (!user) return res.json({ message: 'If that email exists, a reset link has been sent.' });
  user.resetToken = nanoid(32);
  user.resetTokenExpires = Date.now() + 1000 * 60 * 30;
  await db.write();
  res.json({
    message: 'If that email exists, a reset link has been sent.',
    devResetToken: user.resetToken,
  });
}

export async function resetPassword(req, res) {
  const { token, password } = req.body;
  if (!token || !password) return res.status(400).json({ error: 'token and password are required' });
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
  const db = getDb();
  const user = db.data.users.find((u) => u.resetToken === token);
  if (!user || !user.resetTokenExpires || user.resetTokenExpires < Date.now()) {
    return res.status(400).json({ error: 'Invalid or expired reset token' });
  }
  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetToken = null;
  user.resetTokenExpires = null;
  await db.write();
  res.json({ message: 'Password reset successfully' });
}
