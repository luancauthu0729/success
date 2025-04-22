const { Schema, model } = require('mongoose');

const TeacherQuizSchema = Schema({
  question: { type: String, required: true },
  options: [{ type: String,default:'null' }],
  correctanswer: { type: String, required: true },
  category: { type: String, default: 'G K' },
  explanation:{type:String,default:''},
  instituteCode: { type: String, required: true },
  type: { type: Number, required: true,default:0 },
  categoryId: { type: String, required: true },
  createdBy: { type: String, required: true },
});
const Question = model('teacherquestions', TeacherQuizSchema);

module.exports = Question;
