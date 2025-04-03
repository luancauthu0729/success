const { Schema, model } = require('mongoose');
const Institute = require('./InstituteSchema');

const signUpSchema = Schema({
  fname: { type: String, require: true },
  lname: { type: String, require: true },
  email: { type: String, require: true },
  password: { type: String, require: true },
  instituteCode: [{ type: String, require: true,default:[] }] ,
  role:{ type: String, require: true,default:"student" },
  school:{type: String, require:true, default:"Trường Đời"} ,
  myReferralCode:{type: String, require:true, default:""} ,
  referralCode:{type: String, require:true, default:""} ,
});
const UserSignUp = model('StudentSignUp', signUpSchema);

module.exports = UserSignUp;
