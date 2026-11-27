const router = require('express').Router();
const { getHistory, getRecord, getStats } = require('../controllers/historyController');

router.get('/stats', getStats);
router.get('/history', getHistory);
router.get('/history/:id', getRecord);

module.exports = router;
