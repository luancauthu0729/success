const express = require('express');
const Question = require('../Db/models/TeacherQuizSchema');
const Student = require('../Db/models/StudentSignUpSchema');
const Categorys = require('../Db/models/CategorySchema');
const checkToken = require('../middleware/check-token');
const classes = require('../Db/models/ClassSchema');

const router = express.Router();

router.post('/add/:categoryId', checkToken, async (req, res) => {
  try {
    const { question, options, correctanswer,explanation,categoryId,type } = req.body;
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const newQuestion = new Question({
      question,
      options,
      correctanswer,
      explanation,
      category: req.params.category,
      instituteCode: req.user.code,
      categoryId,
      createdBy: req.user.userId,
      type
    });

    await newQuestion.save();
    res
      .status(201)
      .json({ message: 'Question added successfully', newQuestion });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/my-questions/:categoryId', checkToken, async (req, res) => {
  try {
    // console.log("User Code:", req.user.code);

    // Lấy role và ID của user
    const userId = req.user.userId;
    const userRole = req.user.role;

    // Nếu là giáo viên, lấy `code` từ token, nếu là học sinh thì lấy từ DB
    const code = userRole === 'teacher' 
      ? req.user.code 
      : (await Student.findById(userId)).instituteCode;

    // Tìm thông tin category
    const category = await Categorys.findOne({ 
      _id: req.params.categoryId, 
      instituteCode: { $in: code }
    });
console.log(category);
    if (!category) {
      return res.status(404).json({ message: "Category không tồn tại hoặc bạn không có quyền truy cập." });
    }

    // Tìm lớp chứa category đó
    const classData = await classes.findOne({ _id: category.classId });

    if (!classData) {
      return res.status(404).json({ message: "Không tìm thấy lớp học liên quan đến category này." });
    }

    // Nếu user là học sinh, kiểm tra xem có trong lớp không
    if (userRole === 'student' && !classData.studentIds.includes(userId)) {
      return res.status(403).json({ message: "Bạn không thuộc lớp học chứa category này." });
    }
 console.log(req.params.categoryId)
 console.log(code)
    // Truy vấn danh sách câu hỏi
    const questions = await Question.find({
      categoryId:req.params.categoryId,
    });
  console.log(questions);
    // console.log(questions);
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/score', async (req, res) => {
  try {
    const { username, answers, category,categoryId } = req.body;

    let score = 0;
    let correctanswer=0
    const totalScore = (await Categorys.findById(categoryId)).score;
    const totalQuest = (await Question.find({ categoryId })).length;
    const scoreplus = Math.round((totalScore / totalQuest) * 10) / 10;
    for (const answer of answers) {
      const question = await Question.findById(answer.questionid);
      if (question && question.correctanswer === answer.selectedoption) {
        score+=scoreplus;
        correctanswer++;
        if(correctanswer==totalQuest){
          score=totalScore;
        }
      }
    }

    res.json({ username, score, category,totalScore,totalQuest,categoryId,correctanswer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to calculate score' });
  }
});

router.patch('/update/:id', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    if (question.createdBy !== req.user.userId) {
      return res.status(403).json({ message: 'Unauthorized teacher' });
    }

    const updatedQuestion = await Question.findByIdAndUpdate(
      req.params.id,
      req.body
    );
    res.json(updatedQuestion);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/delete/:id', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    if (question.createdBy !== req.user.userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await question.deleteOne();
    res.json({ message: 'Question deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.delete('/deleteall/:category', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const question = await Question.find({ category: req.params.category });
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    await Question.deleteMany({});
    res.json({ message: 'Question deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;
