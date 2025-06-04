const { Schema, model } = require('mongoose');

const signUpSchema = Schema({
  fname: { type: String, require: true },
  lname: { type: String, require: true },
  email: { type: String, require: true },
  password: { type: String, require: true },
  instituteCode: { type: String, require: true },
  role:{type: String,default:"teacher"},
  myReferralCode:{type: String, require:true, default:""} ,
  referralCode:{type: String, require:true, default:""} ,
  createdAt: { type: Date, default: Date.now } ,
  username:{type:String, require:true, default:''},
      resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
});
const UserSignUp = model('TeacherSignUp', signUpSchema);

module.exports = UserSignUp;
