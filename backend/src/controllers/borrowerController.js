const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

/**
 * POST /api/borrowers  (Admin only)
 * Creates a borrower user account.
 */
const createBorrower = asyncHandler(async (req, res) => {
  const { name, phone, email, password, address } = req.body;

  if (!name || !phone || !password) {
    throw new ApiError(400, 'Name, phone and password are required.');
  }
  if (!/^\d{10}$/.test(phone)) {
    throw new ApiError(400, 'Phone number must be exactly 10 digits.');
  }

  const dup = await pool.query('SELECT id FROM users WHERE phone = $1', [phone]);
  if (dup.rows.length > 0) {
    throw new ApiError(409, 'A user with this phone number already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (name, phone, email, password_hash, role, address)
     VALUES ($1, $2, $3, $4, 'borrower', $5)
     RETURNING id, name, phone, email, address, is_active, created_at`,
    [name, phone, email || null, passwordHash, address || null]
  );

  res.status(201).json({ success: true, data: result.rows[0] });
});

/**
 * GET /api/borrowers  (Admin only)
 * Supports ?search=&page=&limit=
 */
const getBorrowers = asyncHandler(async (req, res) => {
  const { search = '', page = 1, limit = 10 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  const searchTerm = `%${search}%`;

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM users
     WHERE role = 'borrower' AND (name ILIKE $1 OR phone ILIKE $1)`,
    [searchTerm]
  );

  const dataResult = await pool.query(
    `SELECT id, name, phone, email, address, is_active, created_at
     FROM users
     WHERE role = 'borrower' AND (name ILIKE $1 OR phone ILIKE $1)
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [searchTerm, limit, offset]
  );

  res.json({
    success: true,
    data: dataResult.rows,
    pagination: {
      total: Number(countResult.rows[0].count),
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(Number(countResult.rows[0].count) / Number(limit)),
    },
  });
});

/**
 * GET /api/borrowers/:id
 * Admin can view any borrower. Borrower can only view themselves.
 */
const getBorrowerById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (req.user.role === 'borrower' && Number(req.user.id) !== Number(id)) {
    throw new ApiError(403, 'You can only view your own information.');
  }

  const result = await pool.query(
    `SELECT id, name, phone, email, address, is_active, created_at
     FROM users WHERE id = $1 AND role = 'borrower'`,
    [id]
  );

  if (result.rows.length === 0) throw new ApiError(404, 'Borrower not found.');
  res.json({ success: true, data: result.rows[0] });
});

/**
 * PUT /api/borrowers/:id  (Admin only)
 */
const updateBorrower = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, phone, email, address, is_active, password } = req.body;

  const existing = await pool.query(
    `SELECT * FROM users WHERE id = $1 AND role = 'borrower'`,
    [id]
  );
  if (existing.rows.length === 0) throw new ApiError(404, 'Borrower not found.');

  if (phone) {
    const dup = await pool.query(
      'SELECT id FROM users WHERE phone = $1 AND id != $2',
      [phone, id]
    );
    if (dup.rows.length > 0) {
      throw new ApiError(409, 'Another user already uses this phone number.');
    }
  }

  let passwordHash = existing.rows[0].password_hash;
  if (password) {
    passwordHash = await bcrypt.hash(password, 10);
  }

  const result = await pool.query(
    `UPDATE users SET
       name = COALESCE($1, name),
       phone = COALESCE($2, phone),
       email = COALESCE($3, email),
       address = COALESCE($4, address),
       is_active = COALESCE($5, is_active),
       password_hash = $6
     WHERE id = $7
     RETURNING id, name, phone, email, address, is_active, updated_at`,
    [name, phone, email, address, is_active, passwordHash, id]
  );

  res.json({ success: true, data: result.rows[0] });
});

/**
 * DELETE /api/borrowers/:id  (Admin only)
 */
const deleteBorrower = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const existing = await pool.query(
    `SELECT id FROM users WHERE id = $1 AND role = 'borrower'`,
    [id]
  );
  if (existing.rows.length === 0) throw new ApiError(404, 'Borrower not found.');

  await pool.query('DELETE FROM users WHERE id = $1', [id]);
  res.json({ success: true, message: 'Borrower deleted successfully.' });
});

module.exports = {
  createBorrower,
  getBorrowers,
  getBorrowerById,
  updateBorrower,
  deleteBorrower,
};
