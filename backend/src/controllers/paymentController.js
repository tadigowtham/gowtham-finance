const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

/**
 * POST /api/payments  (Admin only)
 * Body: { loan_id, amount, payment_date, note }
 * Records a payment and atomically updates the loan's running totals.
 */
const createPayment = asyncHandler(async (req, res) => {
  const { loan_id, amount, payment_date, note } = req.body;

  if (!loan_id || !amount) {
    throw new ApiError(400, 'loan_id and amount are required.');
  }
  if (Number(amount) <= 0) {
    throw new ApiError(400, 'Payment amount must be greater than zero.');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const loanResult = await client.query(
      'SELECT * FROM loans WHERE id = $1 FOR UPDATE',
      [loan_id]
    );
    if (loanResult.rows.length === 0) {
      throw new ApiError(404, 'Loan not found.');
    }

    const loan = loanResult.rows[0];

    if (loan.status === 'completed') {
      throw new ApiError(400, 'This loan is already fully paid.');
    }

    if (Number(amount) > Number(loan.remaining_balance)) {
      throw new ApiError(
        400,
        `Payment amount (₹${amount}) cannot exceed the remaining balance (₹${loan.remaining_balance}).`
      );
    }

    const newAmountPaid = (Number(loan.amount_paid) + Number(amount)).toFixed(2);
    const newRemainingBalance = (Number(loan.remaining_balance) - Number(amount)).toFixed(2);
    const newWeeksCompleted = loan.weeks_completed + 1;
    const newStatus = Number(newRemainingBalance) <= 0 ? 'completed' : 'active';

    const nextDueDate = new Date(loan.next_due_date);
    nextDueDate.setDate(nextDueDate.getDate() + 7);

    const paymentResult = await client.query(
      `INSERT INTO payments (loan_id, amount, week_number, payment_date, recorded_by, note)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [loan_id, amount, newWeeksCompleted, payment_date || new Date(), req.user.id, note || null]
    );

    const updatedLoan = await client.query(
      `UPDATE loans SET
         amount_paid = $1,
         remaining_balance = $2,
         weeks_completed = $3,
         status = $4,
         next_due_date = $5
       WHERE id = $6
       RETURNING *`,
      [newAmountPaid, newRemainingBalance, newWeeksCompleted, newStatus, nextDueDate, loan_id]
    );

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      data: {
        payment: paymentResult.rows[0],
        loan: updatedLoan.rows[0],
      },
    });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});

/**
 * GET /api/payments/:loanId
 * Admin: any loan's history. Borrower: only their own loan's history.
 */
const getPaymentsByLoan = asyncHandler(async (req, res) => {
  const { loanId } = req.params;

  const loanResult = await pool.query('SELECT borrower_id FROM loans WHERE id = $1', [loanId]);
  if (loanResult.rows.length === 0) throw new ApiError(404, 'Loan not found.');

  if (
    req.user.role === 'borrower' &&
    Number(loanResult.rows[0].borrower_id) !== Number(req.user.id)
  ) {
    throw new ApiError(403, 'You can only view your own payment history.');
  }

  const result = await pool.query(
    `SELECT p.*, u.name AS recorded_by_name
     FROM payments p
     LEFT JOIN users u ON u.id = p.recorded_by
     WHERE p.loan_id = $1
     ORDER BY p.week_number ASC`,
    [loanId]
  );

  res.json({ success: true, data: result.rows });
});

module.exports = { createPayment, getPaymentsByLoan };
