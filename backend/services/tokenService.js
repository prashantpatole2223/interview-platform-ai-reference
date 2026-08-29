const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const RefreshToken = require('../models/RefreshToken');

/**
 * Converts strings like "15m" / "7d" into a millisecond duration.
 * Supports s (seconds), m (minutes), h (hours), d (days).
 */
const parseDurationToMs = (duration) => {
  const match = /^(\d+)([smhd])$/.exec(duration);
  if (!match) return 15 * 60 * 1000; // fallback: 15 minutes
  const value = Number(match[1]);
  const unit = match[2];
  const unitMs = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
  return value * unitMs[unit];
};

const generateAccessToken = (userId, role) => {
  return jwt.sign({ sub: userId, role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  });
};

/**
 * Creates a refresh token (a random opaque string, NOT a JWT) and persists
 * it in the database so it can be looked up / revoked on logout.
 */
const generateRefreshToken = async (userId) => {
  const token = crypto.randomBytes(48).toString('hex');
  const expiresInMs = parseDurationToMs(process.env.JWT_REFRESH_EXPIRES_IN || '7d');
  const expiresAt = new Date(Date.now() + expiresInMs);

  await RefreshToken.create({ user: userId, token, expiresAt });

  return { token, expiresAt };
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
};

/**
 * Looks up a refresh token in the DB and ensures it is valid (exists,
 * not revoked, not expired). Returns the document or null.
 */
const findValidRefreshToken = async (token) => {
  const doc = await RefreshToken.findOne({ token, revoked: false });
  if (!doc) return null;
  if (doc.expiresAt.getTime() < Date.now()) return null;
  return doc;
};

const revokeRefreshToken = async (token) => {
  await RefreshToken.updateOne({ token }, { revoked: true });
};

const revokeAllUserTokens = async (userId) => {
  await RefreshToken.updateMany({ user: userId, revoked: false }, { revoked: true });
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  findValidRefreshToken,
  revokeRefreshToken,
  revokeAllUserTokens,
  parseDurationToMs,
};
