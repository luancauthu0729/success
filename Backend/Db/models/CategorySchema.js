const { Schema, model } = require('mongoose');

const categorySchema = Schema({
  category: { type: String, require: true },
  instituteCode: { type: String, require: true },
  score: { type: Number, require: true,default:10 },
  classId:{ type:String, require:true },
  price:{type:Number,require:true, default:50000}
});
const category = model('categories', categorySchema);

module.exports = category;
