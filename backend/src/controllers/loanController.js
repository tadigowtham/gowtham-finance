const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

/**
 * POST /api/loans  (Admin only)
 * Creates a new loan for a borrower.
 * Body: { borrower_id, loan_amount, total_payable, duration_weeks, start_date }
 */
const createLoan = asyncHandler(async (req, res) => {
  const { borrower_id, loan_amount, total_payable, duration_weeks, start_date } = req.body;

  if (!borrower_id || !loan_amount || !total_payable || !duration_weeks) {
    throw new ApiError(400, 'borrower_id, loan_amount, total_payable and duration_weeks are required.');
  }
  if (Number(loan_amount) <= 0) throw new ApiError(400, 'Loan amount cannot be negative or zero.');
  if (Number(total_payable) < Number(loan_amount)) {
    throw new ApiError(400, 'Total payable cannot be less than the loan amount.');
  }
  if (Number(duration_weeks) <= 0) throw new ApiError(400, 'Duration must be at least 1 week.');

  const borrowerCheck = await pool.query(
    `SELECT id FROM users WHERE id = $1 AND role = 'borrower'`,
    [borrower_id]
  );
  if (borrowerCheck.rows.length === 0) throw new ApiError(404, 'Borrower not found.');

  const weeklyInstallment = (Number(total_payable) / Number(duration_weeks)).toFixed(2);
  const startDate = start_date ? new Date(start_date) : new Date();
  const nextDueDate = new Date(startDate);
  nextDueDate.setDate(nextDueDate.getDate() + 7);

  const result = await pool.query(
    `INSERT INTO loans
       (borrower_id, loan_amount, interest_amount, total_payable, duration_weeks,
        weekly_installment, amount_paid, remaining_balance, weeks_completed,
        start_date, next_due_date, status, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, 0, $4, 0, $7, $8, 'active', $9)
     RETURNING *`,
    [
      borrower_id,
      loan_amount,
      (Number(total_payable) - Number(loan_amount)).toFixed(2),
      total_payable,
      duration_weeks,
      weeklyInstallment,
      startDate,
      nextDueDate,
      req.user.id,
    ]
  );

  res.status(201).json({ success: true, data: result.rows[0] });
});

/**
 * GET /api/loans
 * Admin: all loans, optional ?status=active|completed|overdue&search=&page=&limit=
 * Borrower: only their own loans
 */
const getLoans = asyncHandler(async (req, res) => {
  const { status, search = '', page = 1, limit = 10 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const searchTerm = `%${search}%`;

  const conditions = [];
  const params = [];

  if (req.user.role === 'borrower') {
    params.push(req.user.id);
    conditions.push(`l.borrower_id = $${params.length}`);
  }

  if (status) {
    params.push(status);
    conditions.push(`l.status = $${params.length}`);
  }

  if (search) {
    params.push(searchTerm);
    conditions.push(`(u.name ILIKE $${params.length} OR u.phone ILIKE $${params.length})`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM loans l JOIN users u ON u.id = l.borrower_id ${whereClause}`,
    params
  );

  params.push(limit);
  params.push(offset);

  const dataResult = await pool.query(
    `SELECT l.*, u.name AS borrower_name, u.phone AS borrower_phone
     FROM loans l
     JOIN users u ON u.id = l.borrower_id
     ${whereClause}
     ORDER BY l.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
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
 * GET /api/loans/:id
 */
const getLoanById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await pool.query(
    `SELECT l.*, u.name AS borrower_name, u.phone AS borrower_phone
     FROM loans l JOIN users u ON u.id = l.borrower_id
     WHERE l.id = $1`,
    [id]
  );

  if (result.rows.length === 0) throw new ApiError(404, 'Loan not found.');

  const loan = result.rows[0];
  if (req.user.role === 'borrower' && Number(loan.borrower_id) !== Number(req.user.id)) {
    throw new ApiError(403, 'You can only view your own loan.');
  }

  res.json({ success: true, data: loan });
});

module.exports = { createLoan, getLoans, getLoanById };
