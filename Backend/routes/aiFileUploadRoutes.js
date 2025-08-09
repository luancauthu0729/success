const express = require('express');
const router = express.Router();
const aiFileUploadController = require('../controllers/aiFileUploadController');
const upload = require('../config/multerConfig'); // Đường dẫn đến file multer
const checktoken = require('../middleware/check-token');

// Định nghĩa route, sử dụng middleware của multer
router.post(
    '/generate-from-file',
    checktoken,
    upload.single('document'), // 'document' là tên của field trong form-data
    aiFileUploadController.generateBundleFromFile
);

module.exports = router;