const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const checktoken = require('../middleware/check-token');

// Định nghĩa route POST để tạo bộ đề
// URL sẽ là: [http://your-domain.com/api/ai/generate-bundle](http://your-domain.com/api/ai/generate-bundle)
router.post('/generate-bundle',checktoken, aiController.generateBundle);

module.exports = router;