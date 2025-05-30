const express = require('express');
const Class = require('../Db/models/ClassSchema');
const checkToken = require('../middleware/check-token');
const mongoose = require('mongoose');
const router = express.Router();
const StudentSignUp= require("../Db/models/StudentSignUpSchema")
const teacherSignUp =require("../Db/models/TeacherSignUpSchema");
const Score = require('../Db/models/ScoreSchema');
const QuizEvaluationSchema = require('../Db/models/QuizEvaluationSchema');
const category = require('../Db/models/CategorySchema');
const { ObjectId } = require('mongoose').Types;
const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Thư mục lưu ảnh
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});
const upload = multer({ storage });
// const classes = require('../Db/models/ClassSchema');
router.post('/add', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { className,price, pushlish } = req.body;
    // const already = await Class.findOne({ className });
    // if (already) {
    //   return res.status(403).json({ message: 'classes already exists' });
    // }
    const newClass = new Class({
      className,
      price, pushlish,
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
router.get('/course', checkToken, async (req, res) => {
  try {
    // Lấy danh sách lớp đã publish
    const classes = await Class.find({ pushlish: true });

    // Tìm thông tin giáo viên tương ứng từ instituteCode
    const enhancedClasses = await Promise.all(
      classes.map(async (cls) => {
        const teacher = await teacherSignUp.findOne({
          instituteCode: cls.instituteCode,
          role: 'teacher',
        }).select('fname lname instituteCode username email');

        return {
          ...cls.toObject(),
          teacherInfo: teacher ? {
            fullName: `${teacher.fname} ${teacher.lname}`,
            email: teacher.email,
            instituteCode: teacher.instituteCode,
            username:teacher.username
          } : null,
        };
      })
    );

    res.status(200).json(enhancedClasses);
  } catch (err) {
    console.error('Lỗi khi lấy dữ liệu lớp học:', err);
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
function timeAgoShort(date) {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60) return `${seconds} giây`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ`;
  const days = Math.floor(hours / 24);
  return `${days} ngày`;
}
router.get('/eva/:classId', checkToken, async (req, res) => {
  try {
    // const StudentSignUpData = await StudentSignUp.findById(req.user.userId);
    const QuizEvaluationData = await QuizEvaluationSchema.find({
      studentId:req.user.userId,
      status:'done'
    });
      // console.log(req.user)
      // console.log(StudentSignUpData.instituteCode)
      // console.log(StudentSignUpData?StudentSignUpData.instituteCode:TeacherSignUpData.instituteCode)
    const categoryData = await category.find({classId:req.params.classId})
 
     const categoryids = categoryData.map(i=>i._id.toString())
    const data = QuizEvaluationData
  .filter(i => categoryids.includes(i.categoryId))
  .sort((b, a) => a.createdAt - b.createdAt)
  .map(item => ({
    ...item,
    time: timeAgoShort(item.createdAt),
  }));
    res.status(200).json(data);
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
router.post('/upload/:classId', upload.single('image'), async (req, res) => { 
  try {
    const classId = req.params.classId;
    const imagePath = req.file.path;

    const updated = await Class.findByIdAndUpdate(classId, {
      image: imagePath
    }, { new: true });

    if (!updated) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json({ message: 'Image uploaded', question: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error uploading image' });
  }
});
router.put('/:classId',async (req, res) => {
  try {
    const { pushlish} = req.body;
    if(pushlish){
      req.body.createdAt=Date.now()
  const  classs = await Class.findByIdAndUpdate(req.params.classId,req.body, { new: true });
    res.status(200).json(classs);
    }else{
  const  classs = await Class.findByIdAndUpdate(req.params.classId,req.body, { new: true });
    res.status(200).json(classs);
    }
  
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
})
router.get('/category/leaderboardschools/:categoryId', async (req, res) => {
  const { categoryId } = req.params;

  try {
    // Bước 1: Lọc tất cả các điểm theo categoryId
    const scores = await Score.find({ categoryId: categoryId });
    console.log(scores);
    if (!scores || scores.length === 0) {
      return res.status(200).json([]);
    }

    // Bước 2: Lấy thông tin học sinh qua studentId từ bảng UserSignUp
    const studentIds = scores.map(score => new ObjectId(score.studentId));
    const students = await StudentSignUp.find({ _id: { $in: studentIds } });

    // Bước 3: Tính toán tổng số câu hỏi (totalQuest) và số câu trả lời đúng (correctanswer) cho mỗi trường
    const schoolStats = {};

    scores.forEach(score => {
      const student = students.find(s => s._id.toString() === score.studentId.toString());
      if (student) {
        const school = student.school;

        if (!schoolStats[school]) {
          schoolStats[school] = {
            totalQuest: 0,
            score:'0',
            count:0,
            correctanswer: 0,
            province:student.province,
            district: student.district,
          };
        }

        schoolStats[school].totalQuest += score.totalQuest;
        schoolStats[school].correctanswer += score.correctanswer;
        schoolStats[school].score = String(Number(schoolStats[school].score)+Number(score.score));
        schoolStats[school].count += score.count;
      }
    });

    // Bước 4: Xếp hạng các trường
    const sortedSchools = Object.keys(schoolStats).map(school => ({
      school,
      ...schoolStats[school]
    }));

    // Sắp xếp trường theo số câu trả lời đúng (correctanswer) và số câu hỏi (totalQuest) (có thể thêm các tiêu chí khác nếu cần)
    sortedSchools.sort((a, b) => {
      console.log(a.score,b.score)
      if (Number(b.score)!== Number(a.score)) {
        return Number(b.score )- Number(a.score);
      }
      return a.count - b.count; // Nếu số câu trả lời đúng bằng nhau, sắp xếp theo tổng câu hỏi
    });

    // Trả về kết quả
    res.status(200).json(sortedSchools);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching rankings." });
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
        $sort: { scoreNum: -1, count: 1 }, // Sắp xếp theo điểm và count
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
