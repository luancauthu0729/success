const { Schema, model } = require('mongoose');

const TeacherQuizSchema = Schema({
  question: { type: String, required: true },
  options: [{ type: String,default:'null' }],
  correctanswer: { type: String, required: true },
  groupName: { type: String, default: 'G K' },
  explanation:{type:String,default:''},
  instituteCode: { type: String, required: true },
  type: { type: Number, required: true,default:0 },
  groupId: { type: String, required: true },
  createdBy: { type: String, required: true },
   image: { type: String,default:'' },
});
const Question = model('teacherquestions', TeacherQuizSchema);

module.exports = Question;
