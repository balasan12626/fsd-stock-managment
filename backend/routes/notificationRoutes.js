const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { getNotifications, markRead, markAllRead } = require('../controllers/notificationController');

router.use(protect, authorize('seller'));
router.get('/', getNotifications);
router.put('/read-all', markAllRead);
router.put('/:notificationId/read', markRead);

module.exports = router;
