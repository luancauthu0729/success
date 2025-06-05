const { Schema, model } = require('mongoose');

const categorySchema = Schema({
  category: { type: String, require: true },
  instituteCode: { type: String, require: true },
  score: { type: Number, require: true,default:10 },
  classId:{ type:String, require:true },
   youtubeLink:{ type:String },
  bundleId:{type:String,require:true},
  teacherId:{type:String,require:true},
  price:{type:Number,require:true, default:50000},
  durationInSeconds:{type:Number,require:true, default:1000},
  type:{type:Number,require:true, default:0},
  groupIds: [
    {
      groupId: { type: String, required: true },
      value: { type: Number, required: true,default:1 },
      type: { type: Number, required: true,default:0 },
      shuffer:{type:Boolean,require:true,default:false}
    }
  ]
  
});
const category = model('categories', categorySchema);

module.exports = category;
