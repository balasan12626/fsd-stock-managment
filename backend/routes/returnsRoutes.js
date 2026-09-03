const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { createReturn, updateReturnStatus, getCustomerReturns, getSellerReturns } = require('../controllers/returnsController');

router.post('/', protect, authorize('customer'), createReturn);
router.get('/my', protect, authorize('customer'), getCustomerReturns);
router.get('/seller', protect, authorize('seller'), getSellerReturns);
router.put('/:returnId/status', protect, authorize('seller', 'admin'), updateReturnStatus);

module.exports = router;
