const express = require('express');
const Question = require('../Db/models/TeacherQuizSchema');
const Student = require('../Db/models/StudentSignUpSchema');
const Categorys = require('../Db/models/CategorySchema');
const checkToken = require('../middleware/check-token');
const classes = require('../Db/models/ClassSchema');
const groupQuestion = require('../Db/models/GroupQuestionSchema');

const router = express.Router();

router.post('/add/:groupId', checkToken, async (req, res) => {
  try {
    const { question, options, correctanswer,explanation,groupId,type ,groupName} = req.body;
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const newQuestion = new Question({
      question,
      options,
      correctanswer,
      explanation,
      groupName: groupName,
      instituteCode: req.user.code,
      groupId,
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
router.get('/my-questions/:groupId', checkToken, async (req, res) => {
  try {

    const userId = req.user.userId;

    // Tìm thông tin category
    const group = await groupQuestion.findOne({ 
      _id: req.params.groupId, 
      teacherId: userId
    });
console.log(group);
    if (!group) {
      return res.status(404).json({ message: "Group không tồn tại hoặc bạn không có quyền truy cập." });
    }
    // Truy vấn danh sách câu hỏi
    const questions = await Question.find({
      groupId:req.params.groupId,
    });
  console.log(questions);
    // console.log(questions);
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.get('/studentquestions/:categoryId', checkToken, async (req, res) => {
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
    });
    if (!category) {
      return res.status(404).json({ message: "Category không tồn tại hoặc bạn không có quyền truy cập." });
    }

    // Tìm lớp chứa category đó
    const classData = await classes.findOne({ _id: category.classId });

    if (!classData) {
      return res.status(404).json({ message: "Không tìm thấy lớp học liên quan đến category này." });
    }

    // Nếu user là học sinh, kiểm tra xem có trong lớp không
    if (!classData.studentIds.includes(userId)) {
      return res.status(403).json({ message: "Bạn không thuộc lớp học chứa category này." });
    }

    const questions = [];

    for (const group of category.groupIds) {
      const { groupId, value } = group;
    
      // Truy vấn groupQuestion để lấy thông tin type và comprehension
      const groupMeta = await groupQuestion.findById(groupId).lean();
    
      if (!groupMeta) continue;
    
      const groupQuestions = await Question.aggregate([
        { $match: { groupId } },
        { $sample: { size: value } }
      ]);
    
      // Nếu type === 1 thì thêm comprehension vào từng câu hỏi
      if (groupMeta.type === 1 && groupMeta.comprehension) {
        groupQuestions.forEach(q => {
          q.comprehension = groupMeta.comprehension;
          q.typeGroup=groupMeta.type
        });
      }
    
      questions.push(...groupQuestions);
    }
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/score', async (req, res) => {
  try {
    const { username, answers, category,categoryId } = req.body;

    let score = 0;
    let correctanswer=0;
    const cateData =await Categorys.findById(categoryId)
    const totalScore = cateData.score;
    const totalQuest =  cateData.groupIds.reduce((sum, item) => sum + item.value, 0);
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
// router.delete('/deleteall/:category', checkToken, async (req, res) => {
//   try {
//     if (!req.user || req.user.role !== 'teacher') {
//       return res.status(403).json({ message: 'Unauthorized' });
//     }

//     const question = await Question.find({ category: req.params.category });
//     if (!question) {
//       return res.status(404).json({ message: 'Question not found' });
//     }

//     await Question.deleteMany({});
//     res.json({ message: 'Question deleted successfully' });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });


module.exports = router;
