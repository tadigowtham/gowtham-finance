const express = require('express');
const router = express.Router();
const { createLoan, getLoans, getLoanById } = require('../controllers/loanController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.post('/', authorize('admin'), createLoan);
router.get('/', getLoans); // admin sees all, borrower sees own (filtered in controller)
router.get('/:id', getLoanById);

module.exports = router;
