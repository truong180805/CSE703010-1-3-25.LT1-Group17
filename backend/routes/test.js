const express = require('express');
const router = express.Router();

const { runTest, getHistory } = require('../controllers/testController');
const authMiddleware = require('../middlewares/authMiddleware'); // Protect route

// Định tuyến API Test - Đường dẫn thực tế: POST /api/test/run
router.post('/run', authMiddleware, runTest);

// Định tuyến Lấy lịch sử - Đường dẫn thực tế: GET /api/test/history
router.get('/history', authMiddleware, getHistory);

module.exports = router;