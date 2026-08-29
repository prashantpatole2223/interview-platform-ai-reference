const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  generateAccessToken,
  generateRefreshToken,
  findValidRefreshToken,
  revokeRefreshToken,
  parseDurationToMs,
} = require('../services/tokenService');

const REFRESH_COOKIE_NAME = process.env.REFRESH_TOKEN_COOKIE_NAME || 'refreshToken';

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: parseDurationToMs(process.env.JWT_REFRESH_EXPIRES_IN || '7d'),
  path: '/api/auth',
});

/**
 * POST /api/auth/signup
 */
const signup = asyncHandler(async (req, res) => {
  console.log('reached to signup')
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: role || 'candidate',
  });

  const accessToken = generateAccessToken(user._id, user.role);
  const { token: refreshToken } = await generateRefreshToken(user._id);

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, cookieOptions());

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: { user: user.toSafeObject(), accessToken },
  });
});

/**
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const { token: refreshToken } = await generateRefreshToken(user._id);

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, cookieOptions());

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: { user: user.toSafeObject(), accessToken },
  });
});

/**
 * POST /api/auth/refresh
 * Reads the refresh token from the httpOnly cookie, validates it against
 * the database, and issues a brand new access token (and rotates the
 * refresh token for better security).
 */
const refresh = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies[REFRESH_COOKIE_NAME];

  if (!incomingToken) {
    throw new ApiError(401, 'No refresh token provided');
  }

  const tokenDoc = await findValidRefreshToken(incomingToken);
  if (!tokenDoc) {
    res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
    throw new ApiError(401, 'Refresh token is invalid or expired, please log in again');
  }

  const user = await User.findById(tokenDoc.user);
  if (!user) {
    throw new ApiError(401, 'User no longer exists');
  }

  // Rotate refresh token: revoke the old one, issue a new one
  await revokeRefreshToken(incomingToken);
  const { token: newRefreshToken } = await generateRefreshToken(user._id);
  const accessToken = generateAccessToken(user._id, user.role);

  res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, cookieOptions());

  res.status(200).json({
    success: true,
    message: 'Token refreshed',
    data: { user: user.toSafeObject(), accessToken },
  });
});

/**
 * POST /api/auth/logout
 */
const logout = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies[REFRESH_COOKIE_NAME];

  if (incomingToken) {
    await revokeRefreshToken(incomingToken);
  }

  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

/**
 * GET /api/auth/me
 */
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user.toSafeObject() } });
});

module.exports = { signup, login, refresh, logout, getMe };
