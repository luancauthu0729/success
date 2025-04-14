const express = require('express');
const UserSignUp = require('../Db/models/StudentSignUpSchema');
const checktoken = require('../middleware/check-token');
const classes = require('../Db/models/ClassSchema');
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
    const studentId = req.body.studentId;
    const classId = req.body.classId; // Lấy studentId từ body của request
     // Lấy studentId từ body của request
    const code = req.user.code; // Lấy code từ req.user.code

    // Tìm sinh viên theo studentId
    const student = await UserSignUp.findById(studentId);

    // Kiểm tra nếu sinh viên không tồn tại
    if (!student) {
      return res.status(404).json({ message: 'Sinh viên không tồn tại' });
    }

    // Kiểm tra xem `req.user.code` đã tồn tại trong `instituteCode` của sinh viên chưa
    if ( !student.instituteCode.includes(code)) {
      const updatedStudent = await UserSignUp.findByIdAndUpdate(
        studentId, // Tìm sinh viên theo ID
        { $push: { instituteCode: code } }, // Thêm code vào mảng instituteCode
        { new: true } // Trả về tài liệu đã được cập nhật
      );
      const updatedStudentClass = await classes.findByIdAndUpdate(
        classId, // Tìm sinh viên theo ID
        { $push: { studentIds: studentId } }, // Thêm code vào mảng instituteCode
        { new: true } // Trả về tài liệu đã được cập nhật
      );
      // Trả về kết quả sau khi cập nhật
   return   res.status(201).json(updatedStudent);
    }
    const updatedStudent = await UserSignUp.findById(studentId);
    // Nếu không tồn tại, thêm `req.user.code` vào mảng `instituteCode`
    // Sử dụng findByIdAndUpdate để cập nhật trực tiếp mà không cần gọi save()
 
    const updatedStudentClass = await classes.findByIdAndUpdate(
      classId, // Tìm sinh viên theo ID
      { $push: { studentIds: studentId } }, // Thêm code vào mảng instituteCode
      { new: true } // Trả về tài liệu đã được cập nhật
    );
    // Trả về kết quả sau khi cập nhật
  return  res.status(201).json(updatedStudent);

  } catch (e) {
    console.log(e)
    res.status(500).json({ message: e.message });
  }
});

router.delete('/students/:studentId', checktoken, async (req, res) => {
  try {
    const studentId = req.params.studentId;
    const userCode = req.user.code;

    // Xóa userCode khỏi instituteCode trong UserSignUp
    const userUpdate = await UserSignUp.findByIdAndUpdate(
      studentId,
      { $pull: { instituteCode: userCode } },
      { new: true }
    );

    if (!userUpdate) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Xóa studentId khỏi studentIds trong Class
    const classUpdate = await classes.updateMany(
      { studentIds: studentId },  // Tìm lớp có chứa studentId
      { $pull: { studentIds: studentId } }, // Xóa studentId khỏi mảng
      { new: true }
    );

    if (!classUpdate) {
      return res.status(404).json({ message: 'Class not found or student not in class' });
    }

    res.status(200).json({ message: 'Student removed successfully', userUpdate, classUpdate });
  } catch (e) {
    console.log(e)
    res.status(500).json({ message: e.message });
  }
});


module.exports = router;
