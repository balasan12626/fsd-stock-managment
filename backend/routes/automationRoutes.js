const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { getAutomationSettings, updateAutomationSettings } = require('../controllers/automationController');

router.use(protect, authorize('seller'));
router.get('/', getAutomationSettings);
router.put('/', updateAutomationSettings);

module.exports = router;
