const { Schema, model } = require('mongoose');

const groupQuestionSchema = Schema({
  groupName: { type: String, require: true },
  teacherId:{type:String,require:true},
  type:{type:Number,require:true, default:0},
  comprehension:{type:String,require:true,default:''}
  // score: { type: Number, require: true,default:10 },
  // classId:{ type:String, require:true },
});
const groupQuestion = model('groupquestions', groupQuestionSchema);

module.exports = groupQuestion;
