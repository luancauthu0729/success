const multer = require('multer');
const upload = multer({ dest: 'uploads/' }); // Thư mục 'uploads' để lưu tệp tạm
module.exports = upload;