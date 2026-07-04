const express = require('express');
const router = express.Router();
const {
  createBorrower,
  getBorrowers,
  getBorrowerById,
  updateBorrower,
  deleteBorrower,
} = require('../controllers/borrowerController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.post('/', authorize('admin'), createBorrower);
router.get('/', authorize('admin'), getBorrowers);
router.get('/:id', getBorrowerById); // admin or the borrower themselves (checked in controller)
router.put('/:id', authorize('admin'), updateBorrower);
router.delete('/:id', authorize('admin'), deleteBorrower);

module.exports = router;
