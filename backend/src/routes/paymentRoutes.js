const express = require('express');
const router = express.Router();
const { createPayment, getPaymentsByLoan } = require('../controllers/paymentController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.post('/', authorize('admin'), createPayment);
router.get('/:loanId', getPaymentsByLoan); // admin or owning borrower (checked in controller)

module.exports = router;
