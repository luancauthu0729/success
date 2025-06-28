// teacher-quiz-backend/Db/models/TeacherQuizSchema.js

const { Schema, model } = require('mongoose');

const TeacherQuizSchema = Schema({
  question: { type: String, required: true }, // Dùng cho tiêu đề/yêu cầu chung
  
  // Dành cho câu hỏi trắc nghiệm
  options: [{ type: String, default: [] }], //
  
  // Dành cho câu hỏi Matching (Nối từ)
  matchingItemsA: [{ type: String, default: [] }], // Cột A
  matchingItemsB: [{ type: String, default: [] }], // Cột B

  correctanswer: { type: String, default: "" }, // Sẽ lưu đáp án dạng "1-b,2-a" cho câu hỏi nối
  groupName: { type: String, default: 'G K' }, //
  explanation:{type:String,default:''}, //
  instituteCode: { type: String, required: true }, //
  type: { type: Number, required: true,default:0 }, //
  groupId: { type: String, required: true }, //
  createdBy: { type: String, required: true }, //
  image: { type: String,default:'' }, //
});

const Question = model('teacherquestions', TeacherQuizSchema);

module.exports = Question;