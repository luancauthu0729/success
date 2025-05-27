const express = require('express');
const UserSignUp = require('../Db/models/StudentSignUpSchema');
const checktoken = require('../middleware/check-token');
const classes = require('../Db/models/ClassSchema');
const QuizEvaluationSchema = require('../Db/models/QuizEvaluationSchema');
const UserOnlineTime = require('../Db/models/UserOnlineTime');
const Score = require('../Db/models/ScoreSchema');
const router = express.Router();

router.get('/students', checktoken, async (req, res) => {
  try {
    // 1. Lấy danh sách user theo instituteCode
    const users = await UserSignUp.find({ instituteCode: req.user.code });
    const userIds = users.map(user => user._id.toString());

    // 2. Lấy bài làm đã hoàn thành
    const evaluations = await QuizEvaluationSchema.find({
      studentId: { $in: userIds },
      status: 'done',
    }).select('evaluation studentId createdAt');

    // 3. Tính ngày bắt đầu (7 ngày trước)
    const startDate = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

    // 4. Lấy tổng thời gian online 7 ngày qua
    const onlineTimes = await UserOnlineTime.aggregate([
      {
        $match: {
          userId: { $in: users.map(u => u._id) },
          date: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$userId',
          totalSeconds: { $sum: '$secondsOnline' }
        }
      }
    ]);

    // Map onlineTime theo userId
    const onlineTimeMap = {};
    onlineTimes.forEach(item => {
      onlineTimeMap[item._id.toString()] = item.totalSeconds;
    });
const scores = await Score.aggregate([
  {
    $match: { studentId: { $in: userIds } }
  },
  {
    $addFields: {
      categoryObjId: { $toObjectId: "$categoryId" } // chuyển string thành ObjectId
    }
  },
  {
    $lookup: {
      from: "categories",
      localField: "categoryObjId",
      foreignField: "_id",
      as: "categoryInfo"
    }
  },
  {
    $unwind: {
      path: "$categoryInfo",
      preserveNullAndEmptyArrays: true
    }
  },
  {
    $group: {
      _id: {
        studentId: "$studentId",
        categoryId: "$categoryId"  // vẫn giữ string để dễ map
      },
      maxScore: { $max: { $toDouble: "$score" } },
      minScore: { $min: { $toDouble: "$score" } },
      categoryName: { $first: "$categoryInfo.category" }
    }
  },
  {
    $project: {
      studentId: "$_id.studentId",
      categoryId: "$_id.categoryId",
      maxScore: 1,
      minScore: 1,
      categoryName: 1
    }
  }
]);
const scoreMap = {}; // { studentId: [{ categoryId, categoryName, maxScore, minScore }, ...] }

scores.forEach(s => {
  if (!scoreMap[s.studentId]) {
    scoreMap[s.studentId] = [];
  }
  scoreMap[s.studentId].push({
    categoryId: s.categoryId,
    categoryName: s.categoryName || 'Không rõ',
    maxScore: s.maxScore,
    minScore: s.minScore
  });
});

    // 5. Kết hợp users + evaluations + online time
  const result = users.map(user => {
  const userIdStr = user._id.toString();
  const userEvaluations = evaluations.filter(e => e.studentId === userIdStr);
  const onlineSeconds = onlineTimeMap[userIdStr] || 0;
  const scoresByCategory = scoreMap[userIdStr] || [];

  return {
    ...user.toObject(),
    evaluations: userEvaluations,
    onlineTimeLast7Days: onlineSeconds,
    scoresByCategory
  };
});


    res.status(201).json(result);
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
