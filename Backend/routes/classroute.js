const express = require('express');
const Class = require('../Db/models/ClassSchema');
const checkToken = require('../middleware/check-token');
const mongoose = require('mongoose');
const router = express.Router();
const StudentSignUp= require("../Db/models/StudentSignUpSchema")
const teacherSignUp =require("../Db/models/TeacherSignUpSchema");
const Score = require('../Db/models/ScoreSchema');
// const classes = require('../Db/models/ClassSchema');
router.post('/add', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { className } = req.body;
    const already = await Class.findOne({ className });
    if (already) {
      return res.status(403).json({ message: 'classes already exists' });
    }
    const newClass = new Class({
      className,
      instituteCode: req.user.code,
    });

    await newClass.save();
    res
      .status(201)
      .json({ message: 'classes added successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/all', checkToken, async (req, res) => {
  try {
    // const StudentSignUpData = await StudentSignUp.findById(req.user.userId);
    const TeacherSignUpData = await teacherSignUp.findById(req.user.userId);
      // console.log(req.user)
      // console.log(StudentSignUpData.instituteCode)
      // console.log(StudentSignUpData?StudentSignUpData.instituteCode:TeacherSignUpData.instituteCode)
    const classes = await Class.find({
      instituteCode: { $in:TeacherSignUpData.instituteCode }
    });

    res.status(200).json(classes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/all', checkToken, async (req, res) => {
  try {
    // const StudentSignUpData = await StudentSignUp.findById(req.user.userId);
    const TeacherSignUpData = await teacherSignUp.findById(req.user.userId);
      // console.log(req.user)
      // console.log(StudentSignUpData.instituteCode)
      // console.log(StudentSignUpData?StudentSignUpData.instituteCode:TeacherSignUpData.instituteCode)
    const classes = await Class.find({
      instituteCode: { $in:TeacherSignUpData.instituteCode }
    });

    res.status(200).json(classes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/student', checkToken, async (req, res) => {
  try {
    // const StudentSignUpData = await StudentSignUp.findById(req.user.userId);
    const studentSignUp = await StudentSignUp.findById(req.user.userId);
      // console.log(req.user)
      // console.log(StudentSignUpData.instituteCode)
      // console.log(StudentSignUpData?StudentSignUpData.instituteCode:TeacherSignUpData.instituteCode)
    const classes = await Class.find({
      studentIds: { $in:studentSignUp._id }
    });

    res.status(200).json(classes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/category/leaderboard/:categoryId', async (req, res) => {
  const { categoryId } = req.params; // Lấy categoryId từ query string

  if (!categoryId) {
    return res.status(400).json({
      success: false,
      message: 'Thiếu categoryId trong yêu cầu',
    });
  }

  try {
    // Truy vấn xếp hạng và nối thông tin từ bảng UserSignUp, thêm điều kiện lọc theo categoryId
    const rankings = await Score.aggregate([
      {
        $match: { categoryId: categoryId }, // Lọc theo categoryId
      },
      {
        $addFields: {
          scoreNum: { $toDouble: "$score" }, // Chuyển đổi score sang kiểu số
        },
      },
      {
        $sort: { scoreNum: -1, count: -1 }, // Sắp xếp theo điểm và count
      },
      {
        // Chuyển đổi studentId (string) thành ObjectId
        $addFields: {
          studentId: { $toObjectId: "$studentId" }
        }
      },
      {
        $lookup: {
          from: 'studentsignups', // Tên collection của UserSignUp trong MongoDB
          localField: 'studentId', // Trường liên kết trong bảng Score
          foreignField: '_id', // Trường tương ứng trong bảng UserSignUp
          as: 'userDetails', // Tên trường mới chứa thông tin người dùng
        },
      },
      {
        $unwind: { path: "$userDetails" } // Giải nén thông tin người dùng từ mảng
      },
      {
        $project: { // Chỉ lấy các trường cần thiết
          studentId: 1,
          name: 1,
          score: 1,
          count: 1,
          category: 1,
          maxscore:1,
          categoryId: 1,
          totalQuest:1,
          correctanswer: 1,
          user: {
            fname: "$userDetails.fname",
            lname: "$userDetails.lname",
            email: "$userDetails.email",
            gender: "$userDetails.gender",
            school: "$userDetails.school",
          },
        },
      },
    ]);
console.log(rankings)
    // Trả về kết quả
    res.json({
      success: true,
      data: rankings,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Có lỗi xảy ra khi lấy xếp hạng',
    });
  }
});
router.get('/info/:classId', checkToken, async (req, res) => {
  try {
    const {classId} = req.params 
    // const StudentSignUpData = await StudentSignUp.findById(req.user.userId);
    const classes = await Class.findById(classId);
           if(!classes){
            res.status(404).json({message:'no class by id'});
           }
    const teacher = await teacherSignUp.findOne({
      instituteCode:classes.instituteCode
    })
    if(!teacher){
      res.status(404).json({message:'no find teacher by instituteCode'});
     }
     const genderCount = await StudentSignUp.find({_id:{$in:classes.studentIds}})
    console.log(genderCount)
      // console.log(req.user)
      // console.log(StudentSignUpData.instituteCode)
      // console.log(StudentSignUpData?StudentSignUpData.instituteCode:TeacherSignUpData.instituteCode)
      let maleCount = 0;
      let femaleCount = 0;
  
      // Iterate through the aggregation result and set counts for each gender
      genderCount.forEach(gender => {
        // if(!gender.gender){
        //   ++maleCount
        // }
        if (gender.gender === 0) {
          ++maleCount;  // 0 represents male
        } else if (gender.gender === 1) {
          ++femaleCount;  // 1 represents female
        }
      });

   return res.status(200).json({
      teacherName:`${teacher.fname} ${teacher.lname}`,
      className:classes.className,
      maleCount,
      femaleCount
    });
  } catch (err) {
    console.log(err)
    res.status(500).json({ message: err.message });
  }
});
// router.get('/default', checkToken, async (req, res) => {
//   try {
//     const categories = await Category.find({ instituteCode: '1'});
//     res.status(200).json(categories);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });
router.delete('/delete/:id', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const classes = await Class.findById(req.params.id);
    if (!classes) {
      return res.status(404).json({ message: 'Class not found' });
    }

    await classes.deleteOne();
    res.json({ message: 'Category deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
