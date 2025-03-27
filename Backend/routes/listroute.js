const express = require('express');
const UserSignUp = require('../Db/models/StudentSignUpSchema');
const checktoken = require('../middleware/check-token');
const router = express.Router();

router.get('/students', checktoken, async (req, res) => {
  try {
    const response = await UserSignUp.find({ instituteCode: req.user.code });
    res.status(201).json(response);
  } catch (e) {
    res.status(500).json(e.message);
  }
});
router.post('/students', checktoken, async (req, res) => {
  try {
    const studentId = req.body.studentId; // Lấy studentId từ body của request
    const code = req.user.code; // Lấy code từ req.user.code

    // Tìm sinh viên theo studentId
    const student = await UserSignUp.findById(studentId);

    // Kiểm tra nếu sinh viên không tồn tại
    if (!student) {
      return res.status(404).json({ message: 'Sinh viên không tồn tại' });
    }

    // Kiểm tra xem `req.user.code` đã tồn tại trong `instituteCode` của sinh viên chưa
    if (student.instituteCode.includes(code)) {
      return res.status(400).json({ message: 'Đã có mã viện này trong danh sách của sinh viên.' });
    }

    // Nếu không tồn tại, thêm `req.user.code` vào mảng `instituteCode`
    // Sử dụng findByIdAndUpdate để cập nhật trực tiếp mà không cần gọi save()
    const updatedStudent = await UserSignUp.findByIdAndUpdate(
      studentId, // Tìm sinh viên theo ID
      { $push: { instituteCode: code } }, // Thêm code vào mảng instituteCode
      { new: true } // Trả về tài liệu đã được cập nhật
    );

    // Trả về kết quả sau khi cập nhật
    res.status(201).json(updatedStudent);

  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.delete('/students/:studentId', checktoken, async (req, res) => {
  try {
    const studentId = req.params.studentId; // Chỉnh sửa lại để lấy studentId từ params
    const userCode = req.user.code;

    // Cập nhật mảng instituteCode, xóa phần tử có giá trị là userCode
    const response = await UserSignUp.findByIdAndUpdate(
      studentId, 
      { $pull: { instituteCode: userCode } },  // $pull để xóa phần tử trong mảng
      { new: true }  // Để trả về tài liệu đã cập nhật
    );

    if (!response) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.status(200).json(response); // Trả về tài liệu đã được cập nhật
  } catch (e) {
    res.status(500).json({ message: e.message }); // Cập nhật thông báo lỗi
  }
});

module.exports = router;
