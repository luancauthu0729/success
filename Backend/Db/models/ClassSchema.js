const { Schema, model } = require('mongoose');

const ClassesSchema = new Schema({
   title: { type: String, required: true,default:"Thêm Tiêu Đề" }, 
  className: { type: String, required: true },
  instituteCode: { type: String, required: true },
  studentIds: [{ type: [String], default: [] }], // Mảng các chuỗi
  price: { type: Number, required: true, default: 50000 },
  pushlish: { type: Boolean, required: true, default: false },
  benefits: { type: String, default: 'Quá nhiều lợi ích' },
  // Các trường mới thêm
  subject: { type: String, default: 'Giáo Viên bổ sung' },             // Môn học
  numberStudent: { type: Number, default: 100 },       // Số lượng học sinh
  description: { type: String, default: 'Giáo Viên bổ sung' },          // Mô tả
  timeframe: { type: String, default: 'Giáo Viên bổ sung' },            // Thời gian (ví dụ: "15 tests (3 per week)")
    createdAt: { type: Date, default: Date.now } ,
     image: { type: String,default:'' },
});

const classes = model('classs', ClassesSchema);

module.exports = classes;
