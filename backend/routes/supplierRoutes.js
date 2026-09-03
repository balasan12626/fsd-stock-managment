const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { createSupplier, getSuppliers, updateSupplier, deleteSupplier, createPurchaseOrder, getPurchaseOrders, updatePurchaseOrderStatus } = require('../controllers/supplierController');

router.use(protect, authorize('seller'));
router.get('/', getSuppliers);
router.post('/', createSupplier);
router.put('/:supplierId', updateSupplier);
router.delete('/:supplierId', deleteSupplier);

// Purchase orders
router.get('/purchase-orders', getPurchaseOrders);
router.post('/purchase-orders', createPurchaseOrder);
router.put('/purchase-orders/:purchaseOrderId/status', updatePurchaseOrderStatus);

module.exports = router;
