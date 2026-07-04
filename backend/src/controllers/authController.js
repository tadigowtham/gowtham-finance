const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

/**
 * POST /api/login
 * Body: { phone, password }
 * Works for both admin and borrower - role is read from DB.
 */
const login = asyncHandler(async (req, res) => {
  const { phone, password } = req.body;

  if (!phone || !password) {
    throw new ApiError(400, 'Phone and password are required.');
  }

  const result = await pool.query(
    'SELECT * FROM users WHERE phone = $1 AND is_active = TRUE',
    [phone]
  );

  const user = result.rows[0];
  if (!user) {
    throw new ApiError(401, 'Invalid phone number or password.');
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid phone number or password.');
  }

  const token = jwt.sign(
    { id: user.id, role: user.role, name: user.name, phone: user.phone },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      phone: user.phone,
      role: user.role,
    },
  });
});

/**
 * GET /api/me - returns currently logged in user's basic profile
 */
const getProfile = asyncHandler(async (req, res) => {
  const result = await pool.query(
    'SELECT id, name, phone, email, role FROM users WHERE id = $1',
    [req.user.id]
  );
  if (result.rows.length === 0) throw new ApiError(404, 'User not found.');
  res.json({ success: true, data: result.rows[0] });
});

module.exports = { login, getProfile };
