const express = require('express');
const router = express.Router();
const { generatePaymentLink } = require("../helpers/helpers");
const { validateSignature } = require("../helpers/helpers");
const checktoken = require('../middleware/check-token');
const UserSignUp = require('../Db/models/StudentSignUpSchema');
const classes = require('../Db/models/ClassSchema');

router.post('/createpayment',checktoken, async (req, res) => {
  try {

       const  amount=99000;
        const  description=`${req.user.userId}-682b39d90ff2604db624a8c5-8_1747663274365_ESRFDZ`;  
//          if (!amount || !description) {
//     return res.status(400).json({ error: "Amount and description are required" });
//   }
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

router.post('/createpaymentcource',checktoken, async (req, res) => {
  try {
const {classId,instituteCode} = req.body;
const classs = await classes.findById(classId);

       const  amount= (((parseFloat(classs.price) || 0) * 1.25) * 1.10)  ;
        const  description=`${req.user.userId}-${classId}-${instituteCode}`;  
//          if (!amount || !description) {
//     return res.status(400).json({ error: "Amount and description are required" });
//   }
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
router.post('/payment', async (req, res) => {
  try {
  
  console.log(req.body)
    const { result, checksum } = req.body;

    if (!result || !checksum) {
        return res.status(400).json({ success: false, error: "Thiếu tham số cần thiết." });
    }

    // Khóa checksum để xác thực
    const CHECKSUM_KEY = "KzbbrvBo4Mq0iPAFCcKQXCS5ofmaxe0l";

    // Xác minh tính hợp lệ của checksum
    const isValid = validateSignature(result, checksum, CHECKSUM_KEY);
    if (!isValid) {
        return res.status(400).json({ success: false, error: "Checksum không hợp lệ." });
    }

    // Giải mã và parse dữ liệu từ `result`
    let transactionData;
    try {
        const decodedResult = Buffer.from(result, "base64").toString();
        transactionData = JSON.parse(decodedResult);
    } catch (error) {
        return res.status(400).json({ success: false, error: "Dữ liệu result không hợp lệ." });
    }

    // Kiểm tra trạng thái giao dịch
    const transactionStatus = parseInt(transactionData.status, 10);

    let statusDescription;
    switch (transactionStatus) {
        case 5:
            statusDescription = "Giao dịch thành công.";
            break;
        case 6:
            statusDescription = "Giao dịch thất bại.";
            break;
        case 8:
            statusDescription = "Giao dịch bị hủy.";
            break;
        case 9:
            statusDescription = "Giao dịch bị từ chối.";
            break;
        case 2:
            statusDescription = "Giao dịch đang xử lý.";
            break;
        case 3:
            statusDescription = "Giao dịch đang chờ kiểm tra.";
            break;
        case 16:
            statusDescription = "Giao dịch đã nhận tiền.";
            break;
        default:
            statusDescription = "Trạng thái không xác định.";
    }

    // Nếu có mã lỗi, xử lý mã lỗi để giải thích thêm
    if (transactionData.error_code) {
        const errorCode = transactionData.error_code;
        statusDescription += ` ${errorCode!='000'?`Mã lỗi: ${errorCode}`:''} - ${mapErrorCodeToMessage(errorCode)}`;
    }

    // Trả kết quả về FE
//     console.log({
//        success: transactionStatus === 5,
//          status: transactionStatus,
//       description: statusDescription,
//         data: transactionData,
//  })

 try {
     const studentId = transactionData.description.split("-")[0];
     const classId = transactionData.description.split("-")[1]; // Lấy studentId từ body của request
      // Lấy studentId từ body của request
     const code =  transactionData.description.split("-")[2]; // Lấy code từ req.user.code
     console.log(studentId)
          console.log(classId)
               console.log(code)
     // Tìm sinh viên theo studentId
     const student = await UserSignUp.findById(studentId);
 
     // Kiểm tra nếu sinh viên không tồn tại
     if (!student) {
       return res.status(404).json({ message: 'Sinh viên không tồn tại' });
     }
 
     if ( !student.instituteCode.includes(code)) {
       const updatedStudent = await UserSignUp.findByIdAndUpdate(
         studentId, // Tìm sinh viên theo ID
         { $push: { instituteCode: code } }, // Thêm code vào mảng instituteCode
         { new: true } // Trả về tài liệu đã được cập nhật
       );
        console.log(updatedStudent)
       const updatedStudentClass = await classes.findByIdAndUpdate(
         classId, // Tìm sinh viên theo ID
         { $push: { studentIds: studentId } }, // Thêm code vào mảng instituteCode
         { new: true } // Trả về tài liệu đã được cập nhật
       );
        console.log(updatedStudentClass)
       // Trả về kết quả sau khi cập nhật
  return  res.status(200).json({status:'success'});
     }
     const updatedStudent = await UserSignUp.findById(studentId);
  
     const updatedStudentClass = await classes.findByIdAndUpdate(
       classId, // Tìm sinh viên theo ID
       { $push: { studentIds: studentId } }, // Thêm code vào mảng instituteCode
       { new: true } // Trả về tài liệu đã được cập nhật
     );
        console.log(updatedStudent)
         console.log(updatedStudentClass)
     // Trả về kết quả sau khi cập nhật
  return  res.status(200).json({status:'success'});
 
   } catch (e) {
     console.log(e)
  return   res.status(500).json({ message: e.message });
   }
    // res.json({
    //     success: transactionStatus === 5,
    //     status: transactionStatus,
    //     description: statusDescription,
    //     data: transactionData,
    // });
  return  res.status(200).json({status:'success'});

  } catch (e) {
    console.log(e)
   return res.status(500).json({ message: e.message });
  }
});
/**
 * Hàm map mã lỗi sang thông báo cụ thể
 * @param {string} errorCode
 * @returns {string}
 */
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
        // Add more error codes as needed
    };
    return errorMessages[errorCode] || "Mã lỗi không xác định.";
}

module.exports = router;
