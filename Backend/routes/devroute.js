const express = require('express');
const router = express.Router();
const { generatePaymentLink, validateSignature } = require("../helpers/helpers");
const checktoken = require('../middleware/check-token');
const UserSignUp = require('../Db/models/StudentSignUpSchema');
const classes = require('../Db/models/ClassSchema');

// Route này được giữ nguyên, không thay đổi
router.post('/createpayment',checktoken, async (req, res) => {
  try {

       const  amount=99000;
        const  description=`${req.user.userId}-682b39d90ff2604db624a8c5-8_1747663274365_ESRFDZ`;
    try {
    const paymentLink = generatePaymentLink(amount, description);
       res
      .status(201)
      .json({ message: 'link payment created successfully',link: paymentLink });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate payment link" });
  }
  
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ROUTE TẠO THANH TOÁN KHÓA HỌC ĐƯỢC CẬP NHẬT
router.post('/createpaymentcource',checktoken, async (req, res) => {
  try {
    // Thêm `plan` vào, nếu không có `plan` thì mặc định là 'lifetime' để tương thích logic cũ
    const {classId, instituteCode, plan = 'lifetime'} = req.body; 

    const course = await classes.findById(classId);
    if (!course) {
      return res.status(404).json({ message: 'Không tìm thấy khóa học.' });
    }

    let amount = 0;
    // Lựa chọn giá tiền dựa trên gói đăng ký
    switch (plan) {
      case 'monthly':
        amount = course.priceMonthly;
        break;
      case 'quarterly':
        amount = course.priceQuarterly;
        break;
      case 'yearly':
        amount = course.priceYearly;
        break;
      case 'lifetime':
        // Nếu là 'lifetime' hoặc không có plan, dùng giá cũ
        amount = course.price; 
        break;
      default:
        return res.status(400).json({ message: 'Gói đăng ký không hợp lệ.' });
    }

    // Nếu không có giá cho gói đã chọn (ngoại trừ gói vĩnh viễn mặc định)
    if (amount === null || amount <= 0) {
      return res.status(400).json({ message: 'Gói đăng ký này hiện không có sẵn.' });
    }
    
    // Gắn `plan` vào `description` để xử lý ở webhook
    const description = `${req.user.userId}-${classId}-${instituteCode}-${plan}`;

    const paymentLink = generatePaymentLink(amount, description);
    res.status(201).json({ message: 'Link thanh toán đã được tạo', link: paymentLink });
  
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// ROUTE XỬ LÝ WEBHOOK THANH TOÁN ĐƯỢC CẬP NHẬT
router.post('/payment', async (req, res) => {
  try {
    const { result, checksum } = req.body;

    if (!result || !checksum) {
        return res.status(400).json({ success: false, error: "Thiếu tham số cần thiết." });
    }

    const CHECKSUM_KEY = "KzbbrvBo4Mq0iPAFCcKQXCS5ofmaxe0l";

    const isValid = validateSignature(result, checksum, CHECKSUM_KEY);
    if (!isValid) {
        return res.status(400).json({ success: false, error: "Checksum không hợp lệ." });
    }

    const decodedResult = Buffer.from(result, "base64").toString();
    const transactionData = JSON.parse(decodedResult);

    // Chỉ xử lý khi giao dịch thành công (status = 5)
    if (parseInt(transactionData.status, 10) !== 5) {
        return res.status(200).json({ status: 'ignored', message: 'Giao dịch không thành công.' });
    }

    // Phân tích description
    const descriptionParts = transactionData.description.split("-");
    const studentId = descriptionParts[0];
    const classId = descriptionParts[1];
    const code = descriptionParts[2];
    // `plan` có thể không tồn tại trong các giao dịch cũ, mặc định là 'lifetime'
    const plan = descriptionParts[3] || 'lifetime'; 

    const student = await UserSignUp.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Sinh viên không tồn tại' });
    }

    // --- LOGIC MỚI: XỬ LÝ THUÊ BAO ---
    let expiryDate = null; // Mặc định là vĩnh viễn
    const now = new Date();
    if (plan === 'monthly') {
        expiryDate = new Date(now.setMonth(now.getMonth() + 1));
    } else if (plan === 'quarterly') {
        expiryDate = new Date(now.setMonth(now.getMonth() + 3));
    } else if (plan === 'yearly') {
        expiryDate = new Date(now.setFullYear(now.getFullYear() + 1));
    }
    
    const subIndex = student.subscriptions.findIndex(s => s.classId.toString() === classId);
    if (subIndex > -1) {
      student.subscriptions[subIndex].accessExpiresAt = expiryDate; // Gia hạn
    } else {
      student.subscriptions.push({ classId: classId, accessExpiresAt: expiryDate }); // Thêm mới
    }
    // ---------------------------------

    // --- LOGIC CŨ GIỮ NGUYÊN ---
    if (code && !student.instituteCode.includes(code)) {
      student.instituteCode.push(code);
    }
    
    // Lưu tất cả thay đổi vào student (cả thuê bao và instituteCode)
    await student.save();
    
    // Thêm sinh viên vào lớp học
    await classes.findByIdAndUpdate(classId, { $addToSet: { studentIds: studentId } });
    // ---------------------------

    return res.status(200).json({status:'success'});

  } catch (e) {
    console.log(e);
    return res.status(500).json({ message: e.message });
  }
});

function mapErrorCodeToMessage(errorCode) {
    const errorMessages = {
        "000": "Giao dịch thành công",
        "100": "Sai mật khẩu OTP",
        "101": "OTP đã hết hiệu lực",
        "105": "Giao dịch bị hủy",
        "108": "Giao dịch bị từ chối do cài đặt thanh toán",
        "210": "Tài khoản không đủ tiền",
        "222": "Lỗi không xác định từ nhà cung cấp",
        "312": "Lỗi checksum",
        "400": "Thẻ tín dụng có vấn đề",
        "600": "Tạo tài khoản Virtual Account thành công",
        "700": "Giao dịch bị hủy bởi người dùng",
        "999": "Giao dịch đang xử lý",
    };
    return errorMessages[errorCode] || "Mã lỗi không xác định.";
}

module.exports = router;