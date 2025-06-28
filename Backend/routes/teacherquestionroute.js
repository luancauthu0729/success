const express = require('express');
const Question = require('../Db/models/TeacherQuizSchema');
const Student = require('../Db/models/StudentSignUpSchema');
const Categorys = require('../Db/models/CategorySchema');
const checkToken = require('../middleware/check-token');
const classes = require('../Db/models/ClassSchema');
const groupQuestion = require('../Db/models/GroupQuestionSchema');
const multer = require('multer');
const path = require('path');
const QuizEvaluationSchema = require('../Db/models/QuizEvaluationSchema');
const evaluateQuiz = require('../controllers/chatgpt');
const router = express.Router();
const Studentscore = require('../Db/models/ScoreSchema')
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
router.post('/upload/:questionId', upload.single('image'), async (req, res) => { 
  try {
    const questionId = req.params.questionId;
    const imagePath = req.file.path;

    const updated = await Question.findByIdAndUpdate(questionId, {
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
router.post('/add/:groupId', checkToken, async (req, res) => {
  try {
    const { question, options, correctanswer, explanation, groupId, type, groupName, matchingItemsA, matchingItemsB } = req.body;
    
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' }); //
    }

    const newQuestion = new Question({
      question,
      options: type === 3 ? [] : options, // Nếu là câu hỏi nối, options sẽ rỗng
      matchingItemsA: type === 3 ? matchingItemsA : [],
      matchingItemsB: type === 3 ? matchingItemsB : [],
      correctanswer,
      explanation,
      groupName,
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
    const typeGroupIndexes = {
      type1: [],  // Lưu index cho type=1
      type2: [],  // Lưu index cho type=2
      type3: []   // Lưu index cho type=3
    };

    // Bước 1: Duyệt qua groupIds theo thứ tự và phân loại
    const groupMetas = [];
    
    for (let i = 0; i < category.groupIds.length; i++) {
      const { groupId, value ,shuffer} = category.groupIds[i];
      const groupMeta = await groupQuestion.findById(groupId).lean();
      if (!groupMeta) continue;
    
      // Phân loại theo type
      if (groupMeta.type === 1) {
        typeGroupIndexes.type1.push(i);  // Lưu lại vị trí của group type=1
      } else if (groupMeta.type === 2) {
        typeGroupIndexes.type2.push(i);  // Lưu lại vị trí của group type=2
      } else if (groupMeta.type === 3) {
        typeGroupIndexes.type3.push(i);  // Lưu lại vị trí của group type=3
      }
    
      groupMetas.push({
        index: i,
        groupId,
        value,
        shuffer,
        groupMeta
      });
    }

    // Bước 2: Random chọn duy nhất 1 group cho từng loại type nếu có nhiều
    let selectedTypeIndexes = {
      type1: null,
      type2: null,
      type3: null
    };

    // Random cho type 1
    if (typeGroupIndexes.type1.length > 0) {
      const randomIndex = Math.floor(Math.random() * typeGroupIndexes.type1.length);
      selectedTypeIndexes.type1 = typeGroupIndexes.type1[randomIndex];
    }

    // Random cho type 2
    if (typeGroupIndexes.type2.length > 0) {
      const randomIndex = Math.floor(Math.random() * typeGroupIndexes.type2.length);
      selectedTypeIndexes.type2 = typeGroupIndexes.type2[randomIndex];
    }

    // Random cho type 3
    if (typeGroupIndexes.type3.length > 0) {
      const randomIndex = Math.floor(Math.random() * typeGroupIndexes.type3.length);
      selectedTypeIndexes.type3 = typeGroupIndexes.type3[randomIndex];
    }

    // Bước 3: Duyệt lại theo thứ tự và lấy câu hỏi
    for (const groupData of groupMetas) {
      const { index, groupId, value, groupMeta ,shuffer} = groupData;
    
      // Bỏ qua các group type=1, type=2, type=3 không được chọn
      if (groupMeta.type === 1 && index !== selectedTypeIndexes.type1) {
        continue;
      }
      if (groupMeta.type === 2 && index !== selectedTypeIndexes.type2) {
        continue;
      }
      if (groupMeta.type === 3 && index !== selectedTypeIndexes.type3) {
        continue;
      }
let groupQuestions=[]
      if(shuffer){
             groupQuestions = await Question.aggregate([
        { $match: { groupId } },
        { $sample: { size: value } }
      ]);
    
      }else{
     groupQuestions = await Question.aggregate([
     { $match: { groupId } },
     { $limit: value }
    ]); }
    
    
      // Thêm thông tin type và comprehension cho câu hỏi
      if (groupMeta.type === 1 && groupMeta.comprehension) {
        groupQuestions.forEach(q => {
          q.comprehension = groupMeta.comprehension;
          q.typeGroup = groupMeta.type;
        });
      }
      if (groupMeta.type === 2 && groupMeta.comprehension) {
        groupQuestions.forEach(q => {
          q.comprehension = groupMeta.comprehension;
          q.typeGroup = groupMeta.type;
        });
      }
      if (groupMeta.type === 3 && groupMeta.comprehension) {
        groupQuestions.forEach(q => {
          q.comprehension = groupMeta.comprehension;
          q.typeGroup = groupMeta.type;
        });
      }

      // Thêm thông tin type cho câu hỏi của type 2 và type 3
      if (groupMeta.type === 2 || groupMeta.type === 3) {
        groupQuestions.forEach(q => {
          q.typeGroup = groupMeta.type;
        });
      }
    
      questions.push(...groupQuestions);
    }
    
    return res.json({questions,durationInSeconds:category.durationInSeconds});
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});
router.get('/studentexams/:categoryId', checkToken, async (req, res) => {
  try {
    // Lấy role và ID của user
    const userId = req.user.userId;
    const userRole = req.user.role;

    // Nếu là giáo viên, lấy `code` từ token, nếu là học sinh thì lấy từ DB
    const code = userRole === 'teacher' 
      ? req.user.code 
      : (await Student.findById(userId)).instituteCode;
//  const studentScore = await Studentscore.findOne({ 
//       categoryId: req.params.categoryId, 
//       studentId:userId
//     });
//     if(studentScore){
//        return res.json({questions:[],durationInSeconds:100000,status:409});
//     }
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
    const typeGroupIndexes = {
      type1: [],  // Lưu index cho type=1
      type2: [],  // Lưu index cho type=2
      type3: []   // Lưu index cho type=3
    };

    // Bước 1: Duyệt qua groupIds theo thứ tự và phân loại
    const groupMetas = [];
    
    for (let i = 0; i < category.groupIds.length; i++) {
      const { groupId, value ,shuffer} = category.groupIds[i];
      const groupMeta = await groupQuestion.findById(groupId).lean();
      if (!groupMeta) continue;
    
      // Phân loại theo type
      if (groupMeta.type === 1) {
        typeGroupIndexes.type1.push(i);  // Lưu lại vị trí của group type=1
      } else if (groupMeta.type === 2) {
        typeGroupIndexes.type2.push(i);  // Lưu lại vị trí của group type=2
      } else if (groupMeta.type === 3) {
        typeGroupIndexes.type3.push(i);  // Lưu lại vị trí của group type=3
      }
    
      groupMetas.push({
        index: i,
        groupId,
        value,
        shuffer,
        groupMeta
      });
    }

    // Bước 2: Random chọn duy nhất 1 group cho từng loại type nếu có nhiều
    let selectedTypeIndexes = {
      type1: null,
      type2: null,
      type3: null
    };

    // Random cho type 1
    if (typeGroupIndexes.type1.length > 0) {
      const randomIndex = Math.floor(Math.random() * typeGroupIndexes.type1.length);
      selectedTypeIndexes.type1 = typeGroupIndexes.type1[randomIndex];
    }

    // Random cho type 2
    if (typeGroupIndexes.type2.length > 0) {
      const randomIndex = Math.floor(Math.random() * typeGroupIndexes.type2.length);
      selectedTypeIndexes.type2 = typeGroupIndexes.type2[randomIndex];
    }

    // Random cho type 3
    if (typeGroupIndexes.type3.length > 0) {
      const randomIndex = Math.floor(Math.random() * typeGroupIndexes.type3.length);
      selectedTypeIndexes.type3 = typeGroupIndexes.type3[randomIndex];
    }

    // Bước 3: Duyệt lại theo thứ tự và lấy câu hỏi
    for (const groupData of groupMetas) {
      const { index, groupId, value, groupMeta ,shuffer} = groupData;
    
      // Bỏ qua các group type=1, type=2, type=3 không được chọn
      if (groupMeta.type === 1 && index !== selectedTypeIndexes.type1) {
        continue;
      }
      if (groupMeta.type === 2 && index !== selectedTypeIndexes.type2) {
        continue;
      }
      if (groupMeta.type === 3 && index !== selectedTypeIndexes.type3) {
        continue;
      }
let groupQuestions=[]
    if (shuffer) {
  groupQuestions = await Question.aggregate([
    { $match: { groupId } },
    { $sample: { size: value } },
    { $project: { correctanswer: 0,explanation:0 } } // bỏ trường correctanswer
  ]);
} else {
  groupQuestions = await Question.aggregate([
    { $match: { groupId } },
    { $limit: value },
    { $project: { correctanswer: 0 ,explanation:0} } // bỏ trường correctanswer
  ]);
}
    
    
      // Thêm thông tin type và comprehension cho câu hỏi
      if (groupMeta.type === 1 && groupMeta.comprehension) {
        groupQuestions.forEach(q => {
          q.comprehension = groupMeta.comprehension;
          q.typeGroup = groupMeta.type;
        });
      }
      if (groupMeta.type === 2 && groupMeta.comprehension) {
        groupQuestions.forEach(q => {
          q.comprehension = groupMeta.comprehension;
          q.typeGroup = groupMeta.type;
        });
      }
      if (groupMeta.type === 3 && groupMeta.comprehension) {
        groupQuestions.forEach(q => {
          q.comprehension = groupMeta.comprehension;
          q.typeGroup = groupMeta.type;
        });
      }

      // Thêm thông tin type cho câu hỏi của type 2 và type 3
      if (groupMeta.type === 2 || groupMeta.type === 3) {
        groupQuestions.forEach(q => {
          q.typeGroup = groupMeta.type;
        });
      }
    
      questions.push(...groupQuestions);
    }
    
    return res.json({questions,durationInSeconds:category.durationInSeconds});
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});
router.post('/score', checkToken, async (req, res) => {
  try {
    const { username, answers, category, categoryId, questions } = req.body; //
    const studentId = req.user.userId;
    let score = 0;
    let correctanswer = 0;
    const cateData = await Categorys.findById(categoryId);
    const totalScore = cateData.score;
    const totalQuest = questions.length;
    const scoreplus = Math.round((totalScore / totalQuest) * 100) / 100;
    let dataEve = [];

    for (const answer of answers) {
      const question = await Question.findById(answer.questionid);
      if (!question) continue;

      let checkCorret = false;

      // Xử lý chấm điểm cho câu hỏi Nối từ (type: 3)
      if (question.type === 3) {
        // Chuẩn hóa chuỗi đáp án đúng từ DB
        const correctAnswerString = question.correctanswer
          .toLowerCase()
          .replace(/\s+/g, '')
          .split(',')
          .sort()
          .join(',');

        // Chuẩn hóa chuỗi câu trả lời của học sinh
        const studentAnswerString = (answer.selectedoption || "")
          .toLowerCase()
          .replace(/\s+/g, '')
          .split(',')
          .sort()
          .join(',');
        
        if (correctAnswerString === studentAnswerString && correctAnswerString !== '') {
            checkCorret = true;
        }

      } else { // Xử lý cho các loại câu hỏi khác (Trắc nghiệm, Tự luận điền từ)
        if (
          question.correctanswer
            .toLowerCase()
            .replace(/[^\w\sÀ-ỹ/]/gi, '')
            .replace(/\s+/g, '')
            .split('/')
            .includes(
              (answer.selectedoption || "")
                .replace(/<\/?(b|strong|i|em|u)>/gi, '')
                .replace(/[^\w\sÀ-ỹ]/gi, '')
                .replace(/\s+/g, '')
                .toLowerCase()
            )
        ) {
          checkCorret = true;
        }
      }

      // Cộng điểm nếu trả lời đúng
      if (checkCorret) {
        score += scoreplus;
        correctanswer++;
      }
      
      if (answer.selectedoption !== '') {
        dataEve.push({
          question: question.question,
          type: question.type,
          options: question.options,
          answer: question.correctanswer,
          answerSelect: answer.selectedoption,
          corret: checkCorret,
          explanation: question.explanation
        });
      }
    }

    if (correctanswer === totalQuest) {
        score = totalScore;
    }

    const record = await QuizEvaluationSchema.create({ studentId, quiz: dataEve, categoryId });
    res.json({ username, score, category, totalScore, totalQuest, categoryId, correctanswer });
    
    // ... (phần gọi evaluateQuiz giữ nguyên)

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to calculate score' });
  }
});

router.patch('/update/:id', checkToken, async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Unauthorized' }); //
    }

    const { type, options, matchingItemsA, matchingItemsB } = req.body;
    let updateData = req.body;

    // Đảm bảo dữ liệu đúng với type
    if (type === 3) {
      updateData.options = [];
    } else {
      updateData.matchingItemsA = [];
      updateData.matchingItemsB = [];
    }

    const updatedQuestion = await Question.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true } // Trả về document sau khi update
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
