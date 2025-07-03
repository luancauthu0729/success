// Db/models/StudentSignUpSchema.js

const { Schema, model } = require('mongoose');
const Institute = require('./InstituteSchema');

const signUpSchema = Schema({
  fname: { type: String, required: true },
  lname: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  phonenumber:{type:Number,require},
  instituteCode: [{ type: String, required: true, default: [] }], // LOGIC CŨ GIỮ NGUYÊN
  role: { type: String, required: true, default: "student" },
  school: { type: String, required: true, default: "Trường Đời" },
  myReferralCode: { type: String, required: true, default: "" },
  referralCode: { type: String, default: "" },
  gender: { type: Number, required: true, default: 0 },
  createdAt: { type: Date, default: Date.now } ,
  province: { type: String, required: true,default:"Tỉnh Cơn Mê" },
  district: { type: String, required: true ,default:"Quận Chúa"},
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },

  // --- TRƯỜNG MỚI ĐỂ QUẢN LÝ THUÊ BAO ---
  subscriptions: [{
    classId: { type: Schema.Types.ObjectId, ref: 'classs', required: true },
    accessExpiresAt: { type: Date, default: null } // `null` nghĩa là truy cập vĩnh viễn
  }]
  // ----------------------------------------
});

const UserSignUp = model('StudentSignUp', signUpSchema);

module.exports = UserSignUp;