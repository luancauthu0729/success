const express = require('express');
const checkToken = require('../middleware/check-token');
const { 
    verifyZaloWebhook,
    handleZaloEventWebhook,
    redeemCodeToJoinClass,
} = require('../controllers/zalo-controller');

const router = express.Router();

router.get('/webhook', verifyZaloWebhook);
router.post('/webhook', handleZaloEventWebhook);
router.post('/redeem-code', checkToken, redeemCodeToJoinClass);

module.exports = router;
