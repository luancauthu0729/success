// Db/models/ClassSchema.js

const { Schema, model } = require('mongoose');

const ClassesSchema = new Schema({
  title: { type: String, required: true, default: "Thêm Tiêu Đề" },
  className: { type: String, required: true },
  instituteCode: { type: String, required: true },
  studentIds: [{ type: [String], default: [] }], // Mảng các chuỗi (LOGIC CŨ GIỮ NGUYÊN)
  
  // --- CÁC TRƯỜNG GIÁ ---
  // Giữ lại `price` cho logic cũ và làm giá mặc định (vĩnh viễn)
  price: { type: Number, required: true, default: 50000 }, 
  // Thêm các trường giá mới cho thuê bao, `null` nếu không áp dụng
  priceMonthly: { type: Number, default: null },
  priceQuarterly: { type: Number, default: null },
  priceYearly: { type: Number, default: null },
  // -----------------------

  pushlish: { type: Boolean, required: true, default: false }, // Giữ nguyên tên trường cũ
  benefits: { type: String, default: 'Quá nhiều lợi ích' },
  subject: { type: String, default: 'Giáo Viên bổ sung' },
  numberStudent: { type: Number, default: 100 },
  description: { type: String, default: 'Giáo Viên bổ sung' },
  timeframe: { type: String, default: 'Giáo Viên bổ sung' },
  createdAt: { type: Date, default: Date.now } ,
  image: { type: String, default:'' },
});

const classes = model('classs', ClassesSchema);

module.exports = classes;