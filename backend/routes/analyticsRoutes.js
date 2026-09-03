const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const { getSellerStats, getDemandForecast, aiCopilot, getSellerPerformanceReport, getSellerDetailedReport } = require('../controllers/analyticsController');

router.get('/stats', protect, authorize('seller'), getSellerStats);
router.get('/forecast', protect, authorize('seller'), getDemandForecast);
router.get('/report', protect, authorize('seller'), getSellerDetailedReport);
router.post('/copilot', protect, authorize('seller'), aiCopilot);

router.get('/admin/seller-performance', adminMiddleware, getSellerPerformanceReport);

module.exports = router;
