const asyncHandler = require('../utils/asyncHandler');

/**
 * GET /api/users/profile
 * Simple endpoint returning the authenticated user's profile.
 * (Kept separate from /api/auth/me for a cleaner REST resource split.)
 */
const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user.toSafeObject() } });
});

module.exports = { getProfile };
