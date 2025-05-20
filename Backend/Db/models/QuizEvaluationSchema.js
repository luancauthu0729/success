// models/QuizEvaluation.js
const mongoose = require("mongoose");

const QuizEvaluationSchema = new mongoose.Schema({
  studentId: String,
  quiz: [{ question: String, answer: String }],
  evaluation: String,
  status: { type: String, enum: ["pending", "done", "error"], default: "pending" },
  createdAt: { type: Date, default: Date.now },
  categoryId:{type: String,require:true},
});

module.exports = mongoose.model("QuizEvaluation", QuizEvaluationSchema);
