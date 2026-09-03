const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const {
    createOrder, updateOrderStatus, getOrderById,
    getCustomerOrders, getSellerOrders, getAllOrders, downloadInvoice
} = require('../controllers/orderController');

// Customer
router.post('/', protect, authorize('customer'), createOrder);
router.get('/my', protect, authorize('customer'), getCustomerOrders);
router.get('/:orderId', protect, getOrderById);
router.get('/:orderId/invoice', protect, downloadInvoice);

// Seller
router.get('/seller/list', protect, authorize('seller'), getSellerOrders);
router.put('/:orderId/status', protect, authorize('seller', 'admin', 'superadmin'), updateOrderStatus);

// Admin
router.get('/admin/all', adminMiddleware, getAllOrders);

module.exports = router;
