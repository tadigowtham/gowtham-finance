const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

/**
 * GET /api/dashboard  (Admin only)
 * Returns aggregated stats for the admin dashboard.
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalBorrowers,
    activeLoans,
    moneyLent,
    collected,
    remaining,
    overdue,
  ] = await Promise.all([
    pool.query(`SELECT COUNT(*) FROM users WHERE role = 'borrower'`),
    pool.query(`SELECT COUNT(*) FROM loans WHERE status = 'active'`),
    pool.query(`SELECT COALESCE(SUM(loan_amount), 0) AS total FROM loans`),
    pool.query(`SELECT COALESCE(SUM(amount_paid), 0) AS total FROM loans`),
    pool.query(`SELECT COALESCE(SUM(remaining_balance), 0) AS total FROM loans WHERE status != 'completed'`),
    pool.query(
      `SELECT COUNT(*) FROM loans WHERE status = 'active' AND next_due_date < CURRENT_DATE`
    ),
  ]);

  // Mark overdue loans dynamically (in case a due date passed since last payment update)
  await pool.query(
    `UPDATE loans SET status = 'overdue'
     WHERE status = 'active' AND next_due_date < CURRENT_DATE`
  );

  res.json({
    success: true,
    data: {
      totalBorrowers: Number(totalBorrowers.rows[0].count),
      activeLoans: Number(activeLoans.rows[0].count),
      totalMoneyLent: Number(moneyLent.rows[0].total),
      totalCollected: Number(collected.rows[0].total),
      remainingBalance: Number(remaining.rows[0].total),
      overdueLoans: Number(overdue.rows[0].count),
    },
  });
});

module.exports = { getDashboardStats };
