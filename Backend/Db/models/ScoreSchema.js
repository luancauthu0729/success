const { Schema, model } = require('mongoose');
const { create } = require('./ClassSchema');

const ScoreSchema = Schema({
  studentId: { type: String, required: true },
  name: { type: String, required: true },
  score: { type: String, required: true },
  maxscore: { type: String, required: true },
  category: { type: String },
  categoryId:{type: String,require:true},
  count:{type:Number,default:0},
  instituteCode: { type: String,default:'1' },
  totalQuest: {type:Number,default:0},
  correctanswer: {type:Number,default:0},
  createdAt: { type: Date, default: Date.now } 
});
const Score = model('studentscore', ScoreSchema);

module.exports = Score;
