const { Schema, model } = require('mongoose');
const Institute = require('./InstituteSchema');

const signUpSchema = Schema({
  fname: { type: String, required: true },
  lname: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  instituteCode: [{ type: String, required: true, default: [] }],
  role: { type: String, required: true, default: "student" },
  school: { type: String, required: true, default: "Trường Đời" },
  myReferralCode: { type: String, required: true, default: "" },
  referralCode: { type: String, default: "" },
  gender: { type: Number, required: true, default: 0 },
  createdAt: { type: Date, default: Date.now } ,
  province: { type: String, required: true,default:"Quận Chúa" },
  district: { type: String, required: true ,default:"Tỉnh Cơn Mê"},
});
const UserSignUp = model('StudentSignUp', signUpSchema);

module.exports = UserSignUp;
