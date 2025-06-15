const express = require('express');
const checkToken = require('../middleware/check-token');
const { 
    handleZaloWebhook, 
    redeemCodeToJoinClass 
} = require('../controllers/zalo-controller');

const router = express.Router();

// @route   POST api/zalo/webhook
// @desc    Nhận webhook từ Zalo OA (ví dụ: sự kiện follow)
// @access  Public
router.post('/webhook', handleZaloWebhook);

// @route   POST api/zalo/redeem-code
// @desc    Sử dụng mã mời để tham gia lớp học
// @access  Private (Chỉ dành cho học viên)
router.post('/redeem-code', checkToken, redeemCodeToJoinClass);

module.exports = router;
